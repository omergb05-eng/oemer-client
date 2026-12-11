package com.oemer.client.test;

import com.oemer.client.OemerConfig;
import com.oemer.client.feature.CapeManager;
import com.oemer.client.feature.FreeCamera;
import com.oemer.client.feature.Freecam;
import com.oemer.client.feature.ImageTools;
import com.oemer.client.feature.Looks;
import com.oemer.client.feature.LooksPack;
import com.oemer.client.feature.MaterialList;
import com.oemer.client.feature.OmerBadge;
import com.oemer.client.feature.Hud;
import com.oemer.client.feature.SchematicPlacer;
import com.oemer.client.feature.SchematicGrid;
import com.oemer.client.feature.Clipper;
import com.oemer.client.feature.ModHud;
import com.oemer.client.feature.NameShare;
import com.oemer.client.feature.NameStyle;
import com.oemer.client.feature.OwnFiles;
import com.oemer.client.feature.Sounds;
import com.oemer.client.gui.CapeEditorScreen;
import com.oemer.client.gui.MaterialListScreen;
import com.oemer.client.gui.OmerScreen;
import com.oemer.client.gui.OmerLoading;
import com.oemer.client.gui.SpotifyScreen;
import com.oemer.client.feature.Crosshair;
import com.oemer.client.feature.CustomCosmetics;
import com.oemer.client.feature.Spotify;
import com.oemer.client.feature.ChestMarker;
import com.oemer.client.feature.DistantHorizonsBridge;
import com.oemer.client.feature.GraphicsPresets;
import com.oemer.client.feature.Folders;
import com.oemer.client.feature.PackTweaks;
import com.oemer.client.feature.PresetArt;
import com.oemer.client.feature.ShulkerPreview;
import com.oemer.client.feature.SpriteCosmetics;
import com.oemer.client.feature.YouTubeMusic;
import com.oemer.client.feature.Zoom;
import com.oemer.client.online.Firebase;
import com.oemer.client.online.FriendSkins;
import com.oemer.client.online.Social;
import com.google.gson.JsonObject;
import com.google.gson.JsonPrimitive;
import com.google.gson.JsonNull;
import com.mojang.blaze3d.platform.InputConstants;
import net.minecraft.core.BlockPos;
import net.minecraft.core.component.DataComponents;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.component.ItemContainerContents;
import net.fabricmc.fabric.api.client.gametest.v1.FabricClientGameTest;
import net.fabricmc.fabric.api.client.gametest.v1.context.ClientGameTestContext;
import net.fabricmc.fabric.api.client.gametest.v1.context.TestSingleplayerContext;
import net.fabricmc.fabric.api.client.screen.v1.Screens;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.components.AbstractButton;
import net.minecraft.client.gui.screens.PauseScreen;
import net.minecraft.client.gui.screens.TitleScreen;
import net.minecraft.client.input.MouseButtonInfo;
import net.minecraft.world.item.Items;

import java.awt.image.BufferedImage;
import java.io.InputStream;
import javax.imageio.ImageIO;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;

/**
 * Startet Minecraft automatisch (in GitHub) und prüft den Ömer Client.
 * Jede Prüfung schreibt eine Zeile "[OEMER-TEST] OK/FAIL ..." ins Log.
 */
@SuppressWarnings("UnstableApiUsage")
public class OemerClientGameTest implements FabricClientGameTest {
	private final List<String> failures = new ArrayList<>();

	private void check(String name, boolean ok, String detail) {
		String line = "[OEMER-TEST] " + (ok ? "OK   " : "FAIL ") + name + (detail.isEmpty() ? "" : "  (" + detail + ")");
		System.out.println(line);
		if (!ok) {
			failures.add(name + " " + detail);
		}
	}

	/** Klickt einen Ömer-Button (eigene Buttons kennt der Fabric-Klick nicht). */
	private static void click(ClientGameTestContext ctx, String text) {
		boolean found = ctx.computeOnClient(mc -> {
			if (mc.gui.screen() == null) {
				return false;
			}
			for (var child : mc.gui.screen().children()) {
				if (child instanceof AbstractButton b && b.getMessage().getString().equals(text)) {
					b.onPress(new MouseButtonInfo(InputConstants.MOUSE_BUTTON_LEFT, 0));
					return true;
				}
			}
			return false;
		});
		if (!found) {
			throw new AssertionError("Button nicht gefunden: " + text);
		}
		ctx.waitTicks(3);
	}

	/** Läuft in einem normalen Thread (der Test-Thread darf Minecraft nicht direkt anfassen). */
	private static void off(Runnable r) {
		Thread t = new Thread(r, "Ömer Test Hintergrund");
		t.start();
		try {
			t.join(30000);
		} catch (InterruptedException ignored) {
		}
	}

	private interface Cond {
		boolean ok() throws Exception;
	}

	private static boolean until(ClientGameTestContext ctx, int maxTicks, Cond c) {
		for (int i = 0; i < maxTicks; i += 4) {
			try {
				if (c.ok()) return true;
			} catch (Exception ignored) {
			}
			ctx.waitTicks(4);
		}
		try {
			return c.ok();
		} catch (Exception e) {
			return false;
		}
	}

	private static byte[] solidPng(int w, int h, int argb) throws Exception {
		BufferedImage img = new BufferedImage(w, h, BufferedImage.TYPE_INT_ARGB);
		for (int x = 0; x < w; x++) for (int y = 0; y < h; y++) img.setRGB(x, y, argb);
		return ImageTools.toPng(img);
	}

	private static boolean denied(Firebase.Session s, String path) {
		try {
			Firebase.get(s, path);
			return false;
		} catch (Firebase.FirebaseException e) {
			return "DENIED".equals(e.code);
		}
	}

	private Firebase.Session bob;
	private String bobMc = "";

	private Firebase.Session makeUser(String email, String name, String mc) throws Exception {
		Firebase.Session s = Firebase.signUp(email, "geheim123");
		Firebase.put(s, "usernames/" + name.toLowerCase(), new JsonPrimitive(s.uid));
		JsonObject prof = new JsonObject();
		prof.addProperty("name", name);
		prof.addProperty("mc", mc);
		prof.add("seen", Firebase.serverTime());
		Firebase.put(s, "profiles/" + s.uid, prof);
		return s;
	}

	/** Anna schreibt Omer eine Nachricht (wie der Client es tut). */
	private static void bobSays(Firebase.Session from, String toUid, String text) throws Exception {
		long ts = Social.serverNow();
		JsonObject m = new JsonObject();
		m.addProperty("from", from.uid);
		m.addProperty("text", text);
		m.addProperty("ts", ts);
		String id = "mt" + ts + (int) (Math.random() * 1000);
		JsonObject ops = new JsonObject();
		ops.add("messages/" + from.uid + "/" + toUid + "/" + id, m);
		ops.add("messages/" + toUid + "/" + from.uid + "/" + id, m);
		ops.addProperty("inbox/" + toUid + "/" + from.uid, ts);
		Firebase.multi(from, ops);
	}

	private void onlineTest(ClientGameTestContext ctx, String page) {
		try {
			onlineTestInner(ctx, page);
		} catch (Throwable t) {
			t.printStackTrace();
			check("online-exception", false, t.toString());
		}
	}

	private void onlineTestInner(ClientGameTestContext ctx, String page) throws Exception {
		if (Firebase.emulator() == null) {
			check("online-emulator", false, "Systemeigenschaft oemer.firebase.emulator fehlt");
			return;
		}
		httpGet(page + "api/state");

		// Anmelde- und Registrier-Formular
		OmerScreen.sectionForTest("FREUNDE", null);
		OmerScreen.friendsForTest(2, null, false);
		ctx.setScreen(() -> new OmerScreen(new TitleScreen()));
		ctx.waitTicks(10);
		check("friends-nav", ctx.computeOnClient(mc -> mc.gui.screen().children().stream().anyMatch(c -> c instanceof AbstractButton b && b.getMessage().getString().equals("Konto erstellen") == false && b.getMessage().getString().equals("Anmelden"))), "");
		ctx.takeScreenshot("50-freunde-anmelden");
		OmerScreen.friendsForTest(2, null, true);
		ctx.setScreen(() -> new OmerScreen(new TitleScreen()));
		ctx.waitTicks(10);
		ctx.takeScreenshot("50b-freunde-registrieren");

		// Konto anlegen: 1 Username = 1 Konto
		Social.register("omer@test.de", "geheim123", "Omer", null);
		check("acc-register", until(ctx, 300, Social::loggedIn) && Social.username().equals("Omer"), Social.status());
		Social.register("zweiter@test.de", "geheim123", "omer", null);
		check("acc-username-unique", until(ctx, 300, () -> Social.status().contains("vergeben")) && Social.username().equals("Omer"), Social.status());
		Social.register("kurz@test.de", "geheim123", "ab", null);
		check("acc-username-invalid", until(ctx, 200, () -> Social.status().contains("3–16")), Social.status());
		Path acc = net.fabricmc.loader.api.FabricLoader.getInstance().getConfigDir().resolve("oemerclient").resolve("account.json");
		String accText = Files.isRegularFile(acc) ? Files.readString(acc) : "";
		check("acc-saved-no-password", accText.contains("refreshToken") && !accText.contains("geheim123"), "");

		// Abmelden / falsches Passwort / Anmelden
		Social.logout();
		check("acc-logout", until(ctx, 200, () -> !Social.loggedIn()), "");
		Social.login("omer@test.de", "falsch!", null);
		check("acc-wrong-password", until(ctx, 300, () -> Social.status().contains("stimmt nicht")) && !Social.loggedIn(), Social.status());
		Social.login("omer@test.de", "geheim123", null);
		check("acc-login", until(ctx, 300, Social::loggedIn) && Social.username().equals("Omer"), Social.status());

		// Zweites Konto "Anna" (Freund) und "Carl" (Anfrage)
		bobMc = java.util.UUID.randomUUID().toString();
		bob = makeUser("anna@test.de", "Anna", bobMc);
		Firebase.Session carl = makeUser("carl@test.de", "Carl", java.util.UUID.randomUUID().toString());
		String me = Social.myUid();

		Social.addFriend("gibtesnicht", null);
		check("friend-unknown", until(ctx, 200, () -> Social.status().contains("gibt es nicht")), Social.status());
		Social.addFriend("Omer", null);
		check("friend-self", until(ctx, 200, () -> Social.status().contains("selbst")), Social.status());
		Social.addFriend("anna", null);
		check("friend-request-sent", until(ctx, 300, () -> Firebase.get(bob, "requests/" + bob.uid).getAsJsonObject().has(me)), "");
		// Anna nimmt an (alles auf einmal, wie der Client)
		JsonObject acceptOps = new JsonObject();
		acceptOps.addProperty("friends/" + bob.uid + "/" + me, true);
		acceptOps.addProperty("friends/" + me + "/" + bob.uid, true);
		acceptOps.add("requests/" + bob.uid + "/" + me, JsonNull.INSTANCE);
		Firebase.multi(bob, acceptOps);
		off(Social::syncNow);
		check("friend-accepted", Social.friend(bob.uid) != null && Social.friend(bob.uid).name.equals("Anna"), "");
		check("friend-online", Social.friend(bob.uid) != null && Social.friend(bob.uid).online(), "");

		// Carl schickt eine Anfrage → erscheint, wird abgelehnt
		JsonObject req = new JsonObject();
		req.addProperty("name", "Carl");
		req.add("ts", Firebase.serverTime());
		Firebase.put(carl, "requests/" + me + "/" + carl.uid, req);
		off(Social::syncNow);
		check("request-incoming", Social.requests().size() == 1 && Social.requests().get(0).name().equals("Carl"), "" + Social.requests().size());

		// Cape + Totem teilen
		ctx.runOnClient(mc -> {
			OemerConfig c = OemerConfig.get();
			c.customCape = true;
			c.capeSelection = "design:3";
			c.customTotem = true;
			c.totemMode = 2;
			c.totemPreset = 0;
			c.shareSkins = true;
		});
		off(Social::syncSkinsLater);
		check("skins-upload", until(ctx, 400, () -> {
			var o = Firebase.get(bob, "skins/" + me).getAsJsonObject();
			return o.has("cape") && o.has("totem");
		}), "");
		check("skins-stranger-denied", denied(carl, "skins/" + me), "");
		// Anna teilt rotes Cape + grünes Totem
		JsonObject sk = new JsonObject();
		sk.addProperty("cape", java.util.Base64.getEncoder().encodeToString(solidPng(64, 32, 0xFFE02020)));
		sk.addProperty("totem", java.util.Base64.getEncoder().encodeToString(solidPng(96, 96, 0xFF20C040)));
		sk.addProperty("name", "{\"t\":\"AnnaStar\",\"m\":0,\"a\":9,\"b\":9,\"f\":true}");
		sk.addProperty("logo", java.util.Base64.getEncoder().encodeToString(solidPng(16, 16, 0xFF1DB954)));
		Firebase.put(bob, "skins/" + bob.uid, sk);
		off(Social::syncNow);
		var annaId = java.util.UUID.fromString(bobMc);
		var annaStyle = ctx.computeOnClient(mc -> NameShare.styleOf(annaId));
		check("friend-name-style", annaStyle != null && annaStyle.text().equals("AnnaStar") && annaStyle.mode() == 0, "" + annaStyle);
		check("friend-logo-texture", ctx.computeOnClient(mc -> NameShare.logoOf(annaId) != null), "");
		check("skins-friend-received", FriendSkins.hasCape(bobMc) && FriendSkins.hasTotem(bob.uid), "");
		check("skins-cape-texture", ctx.computeOnClient(mc -> FriendSkins.capeFor(java.util.UUID.fromString(bobMc)) != null), "");

		// Chat
		Social.send(bob.uid, "Hallo Anna!", null);
		check("chat-sent", until(ctx, 300, () -> {
			var o = Firebase.get(bob, "messages/" + bob.uid + "/" + me).getAsJsonObject();
			return o.entrySet().stream().anyMatch(e -> e.getValue().getAsJsonObject().get("text").getAsString().equals("Hallo Anna!"));
		}), "");
		long ts = Social.serverNow();
		JsonObject m = new JsonObject();
		m.addProperty("from", bob.uid);
		m.addProperty("text", "Hey Ömer, hörst du mit? 🎵");
		m.addProperty("ts", ts);
		JsonObject ops = new JsonObject();
		ops.add("messages/" + bob.uid + "/" + me + "/mx1", m);
		ops.add("messages/" + me + "/" + bob.uid + "/mx1", m);
		ops.addProperty("inbox/" + me + "/" + bob.uid, ts);
		Firebase.multi(bob, ops);
		off(Social::syncNow);
		check("chat-received", Social.chat(bob.uid).size() == 2 && Social.unread(bob.uid) == 1, Social.chat(bob.uid).size() + " Nachrichten, " + Social.unread(bob.uid) + " ungelesen");

		// Musik teilen
		ctx.runOnClient(mc -> YouTubeMusic.play(new YouTubeMusic.Track("jNQXAC9IVRw", "Me at the zoo", "jawed")));
		httpGet(page + "api/state");
		off(Social::publishNow);
		check("music-published", until(ctx, 200, () -> Firebase.get(bob, "listening/" + me).getAsJsonObject().get("title").getAsString().equals("Me at the zoo")), "");
		Social.setMusicFor(bob.uid, false, null);
		check("music-hidden-for-friend", until(ctx, 300, () -> denied(bob, "listening/" + me)), "");
		Social.setMusicFor(bob.uid, true, null);
		check("music-visible-again", until(ctx, 300, () -> !denied(bob, "listening/" + me)), "");
		ctx.runOnClient(mc -> OemerConfig.get().shareMusic = false);
		off(Social::publishNow);
		check("music-global-off", until(ctx, 200, () -> Firebase.get(bob, "listening/" + me).isJsonNull()), "");
		ctx.runOnClient(mc -> OemerConfig.get().shareMusic = true);

		// Anna hört Musik → Ömer sieht es und hört mit
		JsonObject l = new JsonObject();
		l.addProperty("id", "dQw4w9WgXcQ");
		l.addProperty("title", "Fools (Lyrics)");
		l.addProperty("artist", "Madison Beer");
		l.addProperty("service", "YouTube");
		l.addProperty("pos", 30000);
		l.add("at", Firebase.serverTime());
		l.addProperty("playing", true);
		Firebase.put(bob, "listening/" + bob.uid, l);
		off(Social::syncNow);
		check("music-friend-visible", Social.friend(bob.uid).listening != null && Social.friend(bob.uid).listening.title().startsWith("Fools"), "");
		check("music-position-advances", Social.friend(bob.uid).listening != null && Social.positionOf(Social.friend(bob.uid).listening) >= 30000, "");

		// Screenshots: Liste, Chat
		OmerScreen.friendsForTest(0, null, false);
		ctx.setScreen(() -> new OmerScreen(new TitleScreen()));
		ctx.waitTicks(20);
		ctx.takeScreenshot("51-freunde-liste");
		String bobUid = bob.uid;
		OmerScreen.friendsForTest(1, bobUid, false);
		ctx.setScreen(() -> new OmerScreen(new TitleScreen()));
		ctx.waitTicks(20);
		ctx.takeScreenshot("52-freunde-chat");
		check("chat-marked-read", until(ctx, 100, () -> Social.unread(bobUid) == 0), "");
		OmerScreen.friendsForTest(2, null, false);
		ctx.setScreen(() -> new OmerScreen(new TitleScreen()));
		ctx.waitTicks(20);
		ctx.takeScreenshot("53-freunde-konto");

		// Mithören nur mit Erlaubnis: Omer fragt an, Anna muss erlauben
		Social.listenAlong(bob.uid, null);
		check("listen-asks-first", until(ctx, 300, () -> Social.status().contains("Anfrage")), Social.status());
		check("listen-request-in-chat", until(ctx, 300, () -> {
			var o = Firebase.get(bob, "messages/" + bob.uid + "/" + me).getAsJsonObject();
			return o.entrySet().stream().anyMatch(e -> e.getValue().getAsJsonObject().get("text").getAsString().equals(Social.LA_REQ));
		}), "");
		check("listen-blocked-without-permission", YouTubeMusic.current() == null || !YouTubeMusic.current().id.equals("dQw4w9WgXcQ"), "");
		// Anna fragt ihrerseits an: Omer sieht die Anfrage im Chat und kann erlauben
		bobSays(bob, me, Social.LA_REQ);
		off(Social::syncNow);
		check("listen-incoming-request", Social.incomingListenRequest(bob.uid) && !Social.mayListen(bob.uid), "");
		OmerScreen.friendsForTest(1, bob.uid, false);
		ctx.setScreen(() -> new OmerScreen(new TitleScreen()));
		ctx.waitTicks(20);
		ctx.takeScreenshot("54-mithoeren-anfrage");
		Social.allowListen(bob.uid, true, null);
		check("listen-allow-saved", until(ctx, 300, () -> Firebase.get(bob, "listenAllow/" + me + "/" + bob.uid).isJsonPrimitive()
				&& Firebase.get(bob, "listenAllow/" + me + "/" + bob.uid).getAsBoolean()), "");
		check("listen-allow-state", Social.mayListen(bob.uid) && !Social.incomingListenRequest(bob.uid), "");
		Social.allowListen(bob.uid, false, null);
		check("listen-revoked", until(ctx, 300, () -> !Social.mayListen(bob.uid)
				&& !Firebase.get(bob, "listenAllow/" + me + "/" + bob.uid).getAsBoolean()), "");
		ctx.setScreen(() -> new TitleScreen());
		ctx.waitTicks(5);
		// Anna erlaubt Omer das Mithören
		Firebase.put(bob, "listenAllow/" + bob.uid + "/" + me, new com.google.gson.JsonPrimitive(true));
		bobSays(bob, me, Social.LA_OK);
		off(Social::syncNow);
		Social.listenAlong(bob.uid, null);
		check("listen-along", until(ctx, 300, () -> YouTubeMusic.current() != null && YouTubeMusic.current().id.equals("dQw4w9WgXcQ")), Social.status());
		httpGet(page + "api/cmd?do=clearqueue");
		l.addProperty("service", "Spotify");
		l.addProperty("id", "");
		Firebase.put(bob, "listening/" + bob.uid, l);
		Social.listenAlong(bob.uid, null);
		check("listen-spotify-refused", until(ctx, 300, () -> Social.status().contains("nur bei YouTube")), Social.status());

		// Anfrage ablehnen
		Social.decline(carl.uid, null);
		check("request-declined", until(ctx, 300, () -> Social.requests().isEmpty()), "");
		ctx.setScreen(() -> new TitleScreen());
		ctx.waitTicks(5);
	}

	/** Im Spiel: ein „Freund“ mit geteiltem Cape bekommt es auf seinen Spieler. */
	private void onlineWorldCheck(ClientGameTestContext ctx) {
		if (Firebase.emulator() == null || bob == null) return;
		boolean capeOnPlayer = ctx.computeOnClient(mc -> {
			var uuid = java.util.UUID.fromString(bobMc);
			var rp = new net.minecraft.client.player.RemotePlayer(mc.level, new com.mojang.authlib.GameProfile(uuid, "Anna"));
			var cape = rp.getSkin().cape();
			return cape != null && cape.equals(FriendSkins.capeFor(uuid));
		});
		check("friend-cape-on-player", capeOnPlayer, "");
		check("friend-name-on-player", ctx.computeOnClient(mc -> {
			var rp0 = new net.minecraft.client.player.RemotePlayer(mc.level, new com.mojang.authlib.GameProfile(java.util.UUID.fromString(bobMc), "Anna"));
			return rp0.getDisplayName().getString().equals("AnnaStar");
		}), "");
		NameShare.drawn = 0;
		ctx.runOnClient(mc -> {
			var uuid = java.util.UUID.fromString(bobMc);
			var rp = new net.minecraft.client.player.RemotePlayer(mc.level, new com.mojang.authlib.GameProfile(uuid, "Anna"));
			try {
				// Spielereinstellung "Cape zeigen" (echte Spieler schicken sie vom Server)
				for (Class<?> k = rp.getClass(); k != null; k = k.getSuperclass()) {
					try {
						var f = k.getDeclaredField("DATA_PLAYER_MODE_CUSTOMISATION");
						f.setAccessible(true);
						@SuppressWarnings("unchecked")
						var acc = (net.minecraft.network.syncher.EntityDataAccessor<Byte>) f.get(null);
						rp.getEntityData().set(acc, (byte) 0x7F);
						break;
					} catch (NoSuchFieldException ignored) {
					}
				}
			} catch (Throwable t) {
				System.out.println("[OEMER-TEST] Hinweis: Cape-Einstellung nicht gesetzt: " + t);
			}
			rp.setPos(mc.player.getX(), mc.player.getY(), mc.player.getZ() + 2.5);
			rp.setYRot(0);
			rp.setYHeadRot(0);
			rp.setXRot(0);
			rp.setId(900001);
			mc.level.addEntity(rp);
		});
		ctx.waitTicks(10);
		check("badge-friend", ctx.computeOnClient(mc -> OmerBadge.isOmer(java.util.UUID.fromString(bobMc))), "");
		ctx.waitTicks(10);
		check("badge-nametag-drawn", OmerBadge.drawn > 0, "drawn=" + OmerBadge.drawn);
		check("friend-logo-drawn", NameShare.drawn > 0, "drawn=" + NameShare.drawn);
		check("sodium-loaded", com.oemer.client.feature.ShaderBridge.sodium(), "");
		check("iris-loaded", com.oemer.client.feature.ShaderBridge.iris(), "");
		check("cape-fps-frame", com.oemer.client.feature.CapeManager.fpsFrame(10, 20, 1000) == 0
				&& com.oemer.client.feature.CapeManager.fpsFrame(10, 20, 100) == 2, "");
		check("anim-frame-at", com.oemer.client.feature.CapeManager.frameAt(new int[]{100, 100, 100}, 300, 150) == 1
				&& com.oemer.client.feature.CapeManager.frameAt(new int[]{100, 100, 100}, 300, 310) == 0, "");
		ctx.runOnClient(mc -> com.oemer.client.online.Notify.push("§bTest§r hat dir geschrieben"));
		ctx.waitTicks(2);
		check("notify-top-right", ctx.computeOnClient(mc -> com.oemer.client.online.Notify.visible() > 0), "");
		ctx.takeScreenshot("55-benachrichtigung");
		ctx.takeScreenshot("54-freund-cape-in-welt");
		ctx.runOnClient(mc -> {
			for (var e : mc.level.entitiesForRendering()) {
				if (e instanceof net.minecraft.client.player.RemotePlayer) e.discard();
			}
		});
		// Aufräumen: Freund entfernen, abmelden
		Social.removeFriend(bob.uid, null);
		Social.logout();
		check("online-cleanup", until(ctx, 300, () -> !Social.loggedIn()), "");
	}

	/** Zeigt den Ömer-Ladescreen fest an (für das Testbild). */
	private static final class TestLoadingScreen extends net.minecraft.client.gui.screens.Screen {
		private final float progress;

		TestLoadingScreen(float progress) {
			super(net.minecraft.network.chat.Component.literal("Ladescreen-Test"));
			this.progress = progress;
		}

		@Override
		public void extractRenderState(net.minecraft.client.gui.GuiGraphicsExtractor g, int mx, int my, float pt) {
			OmerLoading.draw(g, 1f, progress, progress >= 0 ? "Welt wird geladen" : "Dimension wird geladen", "test");
		}
	}

	/** Buntes Testbild (Verlauf mit Kreis). */
	private static java.awt.image.BufferedImage testImage(java.awt.Color a, java.awt.Color b) {
		var img = new java.awt.image.BufferedImage(800, 450, java.awt.image.BufferedImage.TYPE_INT_ARGB);
		var g = img.createGraphics();
		g.setPaint(new java.awt.GradientPaint(0, 0, a, 800, 450, b));
		g.fillRect(0, 0, 800, 450);
		g.setColor(new java.awt.Color(255, 255, 255, 200));
		g.fillOval(300, 125, 200, 200);
		g.dispose();
		return img;
	}

	private static String readSafe(Path p) {
		try {
			return Files.readString(p);
		} catch (Exception e) {
			return "";
		}
	}

	private static int seqOf(String stateJson) {
		var m = java.util.regex.Pattern.compile("\"seq\":(\\d+)").matcher(stateJson);
		return m.find() ? Integer.parseInt(m.group(1)) : -1;
	}

	private static String httpGet(String url) {
		try {
			var client = java.net.http.HttpClient.newHttpClient();
			var r = client.send(java.net.http.HttpRequest.newBuilder(java.net.URI.create(url)).build(),
					java.net.http.HttpResponse.BodyHandlers.ofString());
			return r.body();
		} catch (Exception e) {
			return "Fehler: " + e;
		}
	}

	private static boolean hasButton(Minecraft mc, String text) {
		return mc.gui.screen() != null && Screens.getWidgets(mc.gui.screen()).stream()
				.anyMatch(w -> w.getMessage().getString().equals(text));
	}

	/** Schreibt ein buntes Pixelbild als .schem (Sponge v2), Breite x Hoehe, 1 Block dick. */
	private static void writeBigPicture(Path target, int w, int h) {
		try {
			java.io.ByteArrayOutputStream raw = new java.io.ByteArrayOutputStream();
			java.io.DataOutputStream o = new java.io.DataOutputStream(raw);
			o.writeByte(10); o.writeUTF("");
			o.writeByte(3); o.writeUTF("Version"); o.writeInt(2);
			o.writeByte(2); o.writeUTF("Width"); o.writeShort(w);
			o.writeByte(2); o.writeUTF("Height"); o.writeShort(h);
			o.writeByte(2); o.writeUTF("Length"); o.writeShort(1);
			o.writeByte(10); o.writeUTF("Palette");
			String[] pal = {"minecraft:white_concrete", "minecraft:orange_concrete", "minecraft:blue_concrete", "minecraft:lime_wool"};
			for (int i = 0; i < pal.length; i++) { o.writeByte(3); o.writeUTF(pal[i]); o.writeInt(i); }
			o.writeByte(0);
			byte[] data = new byte[w * h];
			for (int yy = 0; yy < h; yy++) for (int xx = 0; xx < w; xx++) data[yy * w + xx] = (byte) (((xx / 16) + (yy / 16)) % 4);
			o.writeByte(7); o.writeUTF("BlockData"); o.writeInt(data.length); o.write(data);
			o.writeByte(0);
			Files.createDirectories(target.getParent());
			try (java.util.zip.GZIPOutputStream gz = new java.util.zip.GZIPOutputStream(Files.newOutputStream(target))) {
				gz.write(raw.toByteArray());
			}
		} catch (Exception e) {
			throw new RuntimeException(e);
		}
	}

	private static void copyAsset(String name, Path target) {
		try (InputStream in = OemerClientGameTest.class.getResourceAsStream("/test-assets/" + name)) {
			Files.createDirectories(target.getParent());
			Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
		} catch (Exception e) {
			throw new RuntimeException(e);
		}
	}

	private static void shotFreecam(ClientGameTestContext ctx, double dx, double dy, double dz, float yaw, float pitch, String name) {
		ctx.runOnClient(mc -> {
			if (!Freecam.isEnabled()) OemerConfig.get().freecam = true;
		});
		ctx.waitTicks(3);
		ctx.runOnClient(mc -> {
			if (Freecam.isEnabled()) {
				Freecam.camera().snapTo(mc.player.getX() + dx, mc.player.getY() + dy, mc.player.getZ() + dz, yaw, pitch);
			}
		});
		ctx.waitTicks(5);
		ctx.takeScreenshot(name);
	}

	@Override
	public void runTest(ClientGameTestContext ctx) {
		// Menü-Animationen aus, damit die Screenshots den fertigen Zustand zeigen (eigener Test weiter unten)
		OmerScreen.calm = true;
		// ---------------------------------------------- Test-Dateien
		ctx.runOnClient(mc -> {
			try {
				Files.createDirectories(CapeManager.folder());
				Files.write(CapeManager.folder().resolve("test-bild.png"), ImageTools.toPng(testImage(java.awt.Color.PINK, java.awt.Color.MAGENTA)));
				Files.createDirectories(LooksPack.totemFolder());
				Files.write(LooksPack.totemFolder().resolve("test-totem.png"), ImageTools.toPng(testImage(java.awt.Color.ORANGE, java.awt.Color.RED)));
				Files.createDirectories(Looks.folder());
				Files.write(Looks.folder().resolve("test-look.png"), ImageTools.toPng(testImage(new java.awt.Color(0x1B2A4A), new java.awt.Color(0xB04A8F))));
				// Flügel-PNG wie ein eigenes Bild: beide Flügel nebeneinander
				var wing = PresetArt.featherWing(PresetArt.WingStyle.GALAXY, 256);
				var pair = new java.awt.image.BufferedImage(512, 256, java.awt.image.BufferedImage.TYPE_INT_ARGB);
				var pg = pair.createGraphics();
				pg.drawImage(PresetArt.mirror(wing), 0, 0, null);
				pg.drawImage(wing, 256, 0, null);
				pg.dispose();
				Files.createDirectories(CustomCosmetics.folder());
				Files.write(CustomCosmetics.folder().resolve("test-fluegel.png"), ImageTools.toPng(pair));
				Files.write(CustomCosmetics.folder().resolve("test-stern.png"), ImageTools.toPng(PresetArt.star(256, 0xFFC21A)));
			} catch (Exception e) {
				throw new RuntimeException(e);
			}
			copyAsset("haus.litematic", MaterialList.folder().resolve("haus.litematic"));
			copyAsset("beep.ogg", Sounds.folder(Sounds.SLOTS[0]).resolve("beep.ogg"));
		});

		// ---------------------------------------------- Startscreen
		ctx.waitFor(mc -> mc.gui.screen() != null && mc.gui.overlay() == null, 1200);
		ctx.waitTicks(20);
		String firstScreen = ctx.computeOnClient(mc -> mc.gui.screen() == null ? "null" : mc.gui.screen().getClass().getName());
		check("first-screen-title", firstScreen.equals(TitleScreen.class.getName()), firstScreen);

		// ---------------------------------------------- Ömer-Ladescreen
		check("loading-overlay-drawn", OmerLoading.overlayFrames > 0, "Bilder=" + OmerLoading.overlayFrames);
		Path shotsDir = net.fabricmc.loader.api.FabricLoader.getInstance().getGameDir().resolve("screenshots");
		check("loading-overlay-screenshot", until(ctx, 200, () -> Files.isRegularFile(shotsDir.resolve("60-ladescreen-start.png"))), "");
		ctx.setScreen(() -> new TestLoadingScreen(0.62f));
		ctx.waitTicks(20);
		ctx.takeScreenshot("62-ladescreen-test");
		ctx.setScreen(() -> new TestLoadingScreen(-1f));
		ctx.waitTicks(15);
		ctx.takeScreenshot("62b-ladescreen-unbestimmt");
		ctx.setScreen(() -> new TitleScreen());
		ctx.waitTicks(10);
		if (!firstScreen.equals(TitleScreen.class.getName())) {
			ctx.takeScreenshot("00-erster-screen");
			ctx.setScreen(() -> new TitleScreen());
		}
		ctx.waitForScreen(TitleScreen.class);
		check("startscreen-button", ctx.computeOnClient(mc -> hasButton(mc, "Ömer Client")), "");
		ctx.takeScreenshot("01-startscreen");

		// ---------------------------------------------- Menü: alle Bereiche
		click(ctx, "Ömer Client");
		check("menu-opens", ctx.computeOnClient(mc -> mc.gui.screen() instanceof OmerScreen), "");
		ctx.waitTicks(10);
		ctx.takeScreenshot("02-mods");
		// 9.0: Einblend-Welle + gleitende Markierung mitten in der Animation
		OmerScreen.calm = false;
		click(ctx, "Settings");
		ctx.takeScreenshot("02a-animation-welle");
		ctx.waitTicks(30);
		ctx.takeScreenshot("02a2-animation-fertig");
		click(ctx, "Mods");
		OmerScreen.calm = true;
		ctx.waitTicks(5);
		click(ctx, "FPS Boost");
		ctx.takeScreenshot("02f-mod-fpsboost");
		click(ctx, "‹ Alle Mods");
		click(ctx, "Just Zoom");
		ctx.takeScreenshot("02b-mod-zoom");
		click(ctx, "‹ Alle Mods");
		ctx.runOnClient(mc -> {
			if (mc.gui.screen() instanceof OmerScreen o) o.searchForTest("no");
		});
		ctx.waitTicks(3);
		ctx.takeScreenshot("02c-mods-suche");
		ctx.runOnClient(mc -> {
			if (mc.gui.screen() instanceof OmerScreen o) o.searchForTest("");
		});
		ctx.waitTicks(2);
		click(ctx, "Material List");
		ctx.takeScreenshot("02d-mod-material");
		click(ctx, "‹ Alle Mods");
		click(ctx, "Custom Crosshair");
		ctx.takeScreenshot("02e-mod-crosshair");
		click(ctx, "Settings");
		ctx.takeScreenshot("03-settings");
		ctx.runOnClient(mc -> mc.gui.screen().mouseScrolled(mc.gui.screen().width / 2.0, mc.gui.screen().height / 2.0, 0, -10));
		ctx.waitTicks(3);
		ctx.takeScreenshot("03b-settings-tasten");
		click(ctx, "Ordner");
		ctx.takeScreenshot("04-ordner");
		click(ctx, "Design");
		ctx.waitFor(mc -> Looks.photoReady(0) && Looks.photoReady(3), 600);
		ctx.waitTicks(40);
		check("background-download", ctx.computeOnClient(mc -> Looks.photoReady(0)), "");
		ctx.takeScreenshot("05-design");
		ctx.runOnClient(mc -> mc.gui.screen().mouseScrolled(mc.gui.screen().width / 2.0, mc.gui.screen().height / 2.0, 0, -8));
		ctx.waitTicks(10);
		ctx.takeScreenshot("05b-design-gescrollt");
		// 9.0: eigenes Bild → Menü-Farbe aus dem Bild + Bild auch in den Minecraft-Menüs
		ctx.runOnClient(mc -> {
			OemerConfig c = OemerConfig.get();
			c.lookMode = true;
			c.lookImage = "test-look.png";
			c.accent = OemerConfig.ACCENT_AUTO;
			c.lookMenus = true;
		});
		boolean autoColor = until(ctx, 200, () -> ctx.computeOnClient(mc -> com.oemer.client.gui.Theme.accent() != 0xFFFFFFFF));
		int accentNow = ctx.computeOnClient(mc -> com.oemer.client.gui.Theme.accent());
		check("accent-from-image", autoColor, Integer.toHexString(accentNow));
		ctx.setScreen(() -> new OmerScreen(null));
		ctx.waitTicks(10);
		ctx.takeScreenshot("05c-design-farbe-aus-bild");
		ctx.setScreen(() -> new net.minecraft.client.gui.screens.options.OptionsScreen(new TitleScreen(), Minecraft.getInstance().options));
		ctx.waitTicks(10);
		ctx.takeScreenshot("05d-bild-in-optionen");
		ctx.runOnClient(mc -> {
			OemerConfig c = OemerConfig.get();
			c.lookMode = false;
			c.accent = 0;
		});
		ctx.setScreen(() -> new OmerScreen(null));
		ctx.waitTicks(5);
		click(ctx, "Musik");
		ctx.takeScreenshot("06-musik-youtube");
		click(ctx, "Spotify");
		ctx.takeScreenshot("06b-musik-spotify");
		click(ctx, "YouTube");
		// Anleitung im Musik-Menue (4 Seiten)
		int helpTabs = ctx.computeOnClient(mc -> com.oemer.client.gui.MusicHelp.tabs().size());
		check("help-tabs", helpTabs == 4, "" + helpTabs);
		int helpBlocks = ctx.computeOnClient(mc -> com.oemer.client.gui.MusicHelp.tabs().stream().mapToInt(t -> t.blocks().size()).sum());
		check("help-content", helpBlocks > 60, "" + helpBlocks);
		String[] helpNames = {"youtube", "jedes-lied", "spotify", "probleme"};
		for (int ht = 0; ht < 4; ht++) {
			final int hti = ht;
			ctx.runOnClient(mc -> com.oemer.client.gui.OmerScreen.helpForTest(hti));
			ctx.setScreen(() -> new OmerScreen(null));
			ctx.waitTicks(8);
			ctx.takeScreenshot("06h" + (ht + 1) + "-anleitung-" + helpNames[ht]);
		}
		ctx.runOnClient(mc -> com.oemer.client.gui.OmerScreen.helpOff());
		ctx.setScreen(() -> new OmerScreen(null));
		ctx.waitTicks(5);
		click(ctx, "Skin");
		click(ctx, "Cape");
		ctx.waitTicks(10);
		ctx.takeScreenshot("07-skin-cape");
		click(ctx, "Totem");
		ctx.waitTicks(10);
		ctx.takeScreenshot("07b-skin-totem");
		click(ctx, "Cosmetics");
		ctx.waitTicks(10);
		ctx.takeScreenshot("07c-skin-cosmetics");
		click(ctx, "Sounds");
		ctx.takeScreenshot("07d-skin-sounds");

		// ---------------------------------------------- YouTube-Musik (Player-Seite + Titel ohne Schlüssel)
		String page = ctx.computeOnClient(mc -> {
			YouTubeMusic.start();
			return YouTubeMusic.url();
		});
		String html = httpGet(page);
		check("yt-page", html.contains("Ömer Music") && html.contains("iframe_api"), html.length() + " Zeichen");
		String state = httpGet(page + "api/state");
		check("yt-state", state.contains("\"volume\""), state.length() > 80 ? state.substring(0, 80) : state);
		YouTubeMusic.Track zoo = YouTubeMusic.resolve("jNQXAC9IVRw");
		check("yt-oembed", zoo.title.toLowerCase().contains("zoo"), zoo.title);
		check("yt-embeddable-yes", YouTubeMusic.embeddable("jNQXAC9IVRw"), "");
		boolean badEnough = YouTubeMusic.embeddable("07SeT_QSJ08");
		boolean vevoMain = YouTubeMusic.embeddable("dQw4w9WgXcQ");
		check("yt-embeddable-info", true, "bad enough (VEVO)=" + badEnough + " rickroll=" + vevoMain);
		String aq = YouTubeMusic.altQuery(new YouTubeMusic.Track("x", "Madison Beer - bad enough (Official Music Video)", "MadisonBeerMusicVEVO"));
		check("yt-alt-query", aq.equals("Madison Beer - bad enough lyrics"), aq);
		String aq2 = YouTubeMusic.altQuery(new YouTubeMusic.Track("x", "Bad Enough [Official Audio]", "Madison Beer - Topic"));
		check("yt-alt-query-topic", aq2.equals("Madison Beer Bad Enough lyrics"), aq2);

		// ---------------------------------------------- Songs löschen, Playlists im Spiel
	httpGet(page + "api/state"); // Player-Seite gilt als verbunden → im Browser öffnet sich nichts
	YouTubeMusic.Track[] tr = {
			new YouTubeMusic.Track("jNQXAC9IVRw", "Me at the zoo", "jawed"),
			new YouTubeMusic.Track("dQw4w9WgXcQ", "Madison Beer - Fools (Lyrics)", "Good Taste Only"),
			new YouTubeMusic.Track("9bZkp7q19f0", "Madison Beer - bittersweet (Lyrics)", "Vibe Music"),
			new YouTubeMusic.Track("kJQP7kiw5Fk", "Madison Beer - yes baby (Lyrics)", "Vibe Music")};
	ctx.runOnClient(mc -> {
		OemerConfig c = OemerConfig.get();
		c.ytLibrary.clear();
		c.ytPlaylists.clear();
		YouTubeMusic.clearQueue();
		for (YouTubeMusic.Track t : tr) YouTubeMusic.toggleLibrary(t);
	});
	check("lib-add", ctx.computeOnClient(mc -> OemerConfig.get().ytLibrary.size() == 4), "");
	ctx.runOnClient(mc -> YouTubeMusic.removeFromLibrary(tr[0]));
	check("lib-remove", ctx.computeOnClient(mc -> OemerConfig.get().ytLibrary.size() == 3 && !YouTubeMusic.inLibrary(tr[0].id)), "");

	YouTubeMusic.Playlist[] pls = new YouTubeMusic.Playlist[2];
	ctx.runOnClient(mc -> {
		pls[0] = YouTubeMusic.createPlaylist("Test Liste");
		pls[1] = YouTubeMusic.createPlaylist("Test Liste");
		for (int i = 1; i < 4; i++) YouTubeMusic.addToPlaylist(pls[0], tr[i]);
		YouTubeMusic.addToPlaylist(pls[0], tr[1]); // doppelt → ignoriert
	});
	check("playlist-create", pls[0].name.equals("Test Liste") && pls[0].tracks.size() == 3, pls[0].name + " " + pls[0].tracks.size());
	check("playlist-unique-name", pls[1].name.equals("Test Liste 2"), pls[1].name);
	ctx.runOnClient(mc -> YouTubeMusic.removeFromPlaylist(pls[0], tr[2]));
	check("playlist-track-remove", pls[0].tracks.size() == 2 && pls[0].tracks.stream().noneMatch(t -> t.id.equals(tr[2].id)), "");

	// Menü: Meine Songs mit ✕, Playlist-Verwaltung, Song zu Playlist
	OmerScreen.sectionForTest("MUSIK", null);
	OmerScreen.musicForTest(null, null);
	ctx.setScreen(() -> new OmerScreen(new TitleScreen()));
	ctx.waitTicks(30);
	ctx.takeScreenshot("11a-musik-loeschen");
	ctx.runOnClient(mc -> mc.gui.screen().mouseScrolled(mc.gui.screen().width / 2.0, mc.gui.screen().height / 2.0, 0, -12));
	ctx.waitTicks(10);
	ctx.takeScreenshot("11b-musik-playlists");
	OmerScreen.musicForTest(null, tr[3]);
	ctx.setScreen(() -> new OmerScreen(new TitleScreen()));
	ctx.waitTicks(20);
	ctx.takeScreenshot("11c-musik-zu-playlist");
	OmerScreen.musicForTest(pls[0], null);
	ctx.setScreen(() -> new OmerScreen(new TitleScreen()));
	ctx.waitTicks(30);
	ctx.takeScreenshot("11d-musik-playlist-offen");
	check("playlist-open-menu", ctx.computeOnClient(mc -> mc.gui.screen() instanceof OmerScreen), "");
	OmerScreen.musicForTest(null, null);

	// Warteschlange: Song entfernen, aktueller Song entfernen, leeren
	httpGet(page + "api/state");
	ctx.runOnClient(mc -> {
		YouTubeMusic.enqueue(tr[1]);
		YouTubeMusic.enqueue(tr[2]);
		YouTubeMusic.enqueue(tr[3]);
	});
	check("queue-add", YouTubeMusic.queue().size() == 3 && YouTubeMusic.current() != null && YouTubeMusic.current().id.equals(tr[1].id), "");
	ctx.runOnClient(mc -> YouTubeMusic.removeFromQueue(2));
	check("queue-remove", YouTubeMusic.queue().size() == 2 && YouTubeMusic.index() == 0, "size=" + YouTubeMusic.queue().size());
	httpGet(page + "api/state");
	ctx.runOnClient(mc -> YouTubeMusic.removeFromQueue(0));
	check("queue-remove-current", YouTubeMusic.queue().size() == 1 && YouTubeMusic.current() != null && YouTubeMusic.current().id.equals(tr[2].id), "");
	httpGet(page + "api/cmd?do=clearqueue");
	check("queue-clear", YouTubeMusic.queue().isEmpty() && YouTubeMusic.current() == null, "");
	// Fehler beim Abspielen: selbst gewählter Song bleibt stehen, automatisches Weiterspringen nur begrenzt
	java.util.List<YouTubeMusic.Track> six = new ArrayList<>();
	for (int i = 0; i < 6; i++) six.add(new YouTubeMusic.Track("aaaaaaaaaa" + i, "Song " + i, "X"));
	ctx.runOnClient(mc -> {
		OemerConfig.get().ytShuffle = false;
		OemerConfig.get().ytRepeat = false;
		YouTubeMusic.playList(six, 3);
	});
	httpGet(page + "api/cmd?do=error&code=150&seq=" + seqOf(httpGet(page + "api/state")));
	String st1 = httpGet(page + "api/state");
	check("yt-error-picked-stays", YouTubeMusic.index() == 3 && YouTubeMusic.message().contains("eingebettet")
			&& !YouTubeMusic.message().contains("übersprungen") && st1.contains("\"play\":false"), "index=" + YouTubeMusic.index() + " " + YouTubeMusic.message());
	ctx.runOnClient(mc -> YouTubeMusic.playList(six, 0));
	httpGet(page + "api/cmd?do=next");
	check("yt-blocked-link", st1.contains("\"blockedUrl\":\"https://www.youtube.com/watch?v\\u003daaaaaaaaaa3"), st1.length() > 0 ? "ok" : "leer");
	check("yt-next-index", YouTubeMusic.index() == 1, "" + YouTubeMusic.index());
	httpGet(page + "api/cmd?do=error&code=150&seq=" + seqOf(httpGet(page + "api/state")));
	check("yt-error-auto-skips", YouTubeMusic.index() == 2 && YouTubeMusic.message().contains("übersprungen"), "index=" + YouTubeMusic.index() + " " + YouTubeMusic.message());
	for (int i = 0; i < 3; i++) httpGet(page + "api/cmd?do=error&code=150&seq=" + seqOf(httpGet(page + "api/state")));
	check("yt-error-skip-limit", YouTubeMusic.index() == 5 || YouTubeMusic.index() == 4, "index=" + YouTubeMusic.index());
	int stopIdx = YouTubeMusic.index();
	httpGet(page + "api/cmd?do=error&code=150&seq=" + seqOf(httpGet(page + "api/state")));
	check("yt-error-stops", YouTubeMusic.index() == stopIdx && httpGet(page + "api/state").contains("\"play\":false"), "index=" + YouTubeMusic.index());
	// ---- YouTube-Seite mit Erweiterung "Ömer Bridge": Minecraft steuert, Seite meldet zurueck
	ctx.runOnClient(mc -> {
		OemerConfig.get().ytMode = 1;
		YouTubeMusic.playList(six, 2);
	});
	String extState = httpGet(page + "api/state?ext=1");
	check("bridge-state-mode", extState.contains("\"mode\":1") && extState.contains("aaaaaaaaaa2") && YouTubeMusic.extensionConnected(), extState.length() > 60 ? extState.substring(0, 60) : extState);
	httpGet(page + "api/status?ext=1&click=0&id=aaaaaaaaaa2&playing=1&pos=12000&dur=200000&title=Bridge%20Song&author=Bridge%20Kanal&ad=0");
	check("bridge-status-accepted", YouTubeMusic.playing() && YouTubeMusic.position() >= 12000 && YouTubeMusic.position() < 20000 && YouTubeMusic.duration() == 200000,
			YouTubeMusic.playing() + " " + YouTubeMusic.position() + " " + YouTubeMusic.duration());
	httpGet(page + "api/status?click=0&id=aaaaaaaaaa2&playing=1&pos=99000&dur=200000");
	check("bridge-embedded-status-ignored", YouTubeMusic.position() < 30000, "" + YouTubeMusic.position());
	httpGet(page + "api/status?ext=1&click=0&id=aaaaaaaaaa2&playing=1&pos=13000&dur=200000&ad=1");
	check("bridge-ad-message", YouTubeMusic.message().contains("Werbung"), YouTubeMusic.message());
	httpGet(page + "api/status?ext=1&click=0&id=aaaaaaaaaa2&playing=1&pos=14000&dur=200000&ad=0");
	check("bridge-ad-message-gone", !YouTubeMusic.message().contains("Werbung"), YouTubeMusic.message());
	httpGet(page + "api/cmd?do=ended&seq=" + seqOf(httpGet(page + "api/state?ext=1")));
	check("bridge-ended-next", YouTubeMusic.index() == 3, "" + YouTubeMusic.index());
	java.nio.file.Path extDir = YouTubeMusic.installExtension();
	check("bridge-extension-files", Files.isRegularFile(extDir.resolve("manifest.json")) && Files.isRegularFile(extDir.resolve("content.js"))
			&& Files.isRegularFile(extDir.resolve("background.js")) && readSafe(extDir.resolve("manifest.json")).contains("Ömer Bridge"), extDir.toString());
	ctx.runOnClient(mc -> {
		OemerConfig.get().ytMode = 0;
		YouTubeMusic.clearQueue();
	});
	httpGet(page + "api/cmd?do=clearqueue");
	// dieselben Löschbefehle wie in der Player-Seite
	httpGet(page + "api/cmd?do=unlib&id=" + tr[1].id);
	check("web-unlib", !YouTubeMusic.inLibrary(tr[1].id), "");
	httpGet(page + "api/cmd?do=unpl&p=0&id=" + tr[3].id);
	check("web-unpl", pls[0].tracks.size() == 1, "" + pls[0].tracks.size());
	httpGet(page + "api/cmd?do=delpl&p=1");
	check("web-delpl", ctx.computeOnClient(mc -> OemerConfig.get().ytPlaylists.size() == 1), "");
	ctx.runOnClient(mc -> {
		YouTubeMusic.clearLibrary();
		YouTubeMusic.deletePlaylist(pls[0]);
	});
	check("lib-playlist-clear", ctx.computeOnClient(mc -> OemerConfig.get().ytLibrary.isEmpty() && OemerConfig.get().ytPlaylists.isEmpty()), "");

	// ---------------------------------------------- Freunde (online, gegen den Firebase-Emulator)
	onlineTest(ctx, page);

	// ---------------------------------------------- Eigene Dateien löschen (Design, Cape, Totem, Cosmetic, Crosshair, Schematic, Kit)
	ctx.runOnClient(mc -> {
		try {
			BufferedImage img = new BufferedImage(16, 16, BufferedImage.TYPE_INT_ARGB);
			for (int x = 0; x < 16; x++) for (int y = 0; y < 16; y++) img.setRGB(x, y, 0xFFFF4F9A);
			for (Path dir : new Path[]{Looks.folder(), CapeManager.folder(), LooksPack.totemFolder(), CustomCosmetics.folder(), Crosshair.folder()}) {
				Files.createDirectories(dir);
				ImageIO.write(img, "png", dir.resolve("zz_del.png").toFile());
			}
			Files.createDirectories(MaterialList.folder());
			Files.writeString(MaterialList.folder().resolve("zz_del.litematic"), "x");
		} catch (Exception e) {
			throw new RuntimeException(e);
		}
		OemerConfig c = OemerConfig.get();
		c.lookImage = "zz_del.png";
		c.lookMode = true;
	});
	OmerScreen.sectionForTest("DESIGN", null);
	ctx.setScreen(() -> new OmerScreen(new TitleScreen()));
	ctx.waitFor(mc -> Looks.photoReady(0), 600);
	ctx.waitTicks(40);
	ctx.takeScreenshot("11e-design-loeschen");
	ctx.runOnClient(mc -> OwnFiles.look("zz_del.png"));
	check("delete-look", ctx.computeOnClient(mc -> !Files.exists(Looks.folder().resolve("zz_del.png")) && OemerConfig.get().lookImage.equals("web:0")), "");
	ctx.runOnClient(mc -> {
		OemerConfig.get().capeSelection = "zz_del.png";
		OwnFiles.cape("zz_del.png");
	});
	check("delete-cape", ctx.computeOnClient(mc -> !Files.exists(CapeManager.folder().resolve("zz_del.png")) && OemerConfig.get().capeSelection.equals("design:0")), "");
	boolean[] wasTotem = new boolean[1];
	ctx.runOnClient(mc -> {
		OemerConfig c = OemerConfig.get();
		c.totemMode = 0;
		c.totemSelection = "zz_del.png";
		wasTotem[0] = OwnFiles.totem("zz_del.png");
	});
	check("delete-totem", wasTotem[0] && ctx.computeOnClient(mc -> !Files.exists(LooksPack.totemFolder().resolve("zz_del.png")) && OemerConfig.get().totemSelection.isEmpty()), "");
	ctx.runOnClient(mc -> {
		SpriteCosmetics.equip(SpriteCosmetics.Slot.HEAD, "custom:zz_del.png");
		OwnFiles.cosmetic("zz_del.png");
	});
	check("delete-cosmetic", ctx.computeOnClient(mc -> !Files.exists(CustomCosmetics.folder().resolve("zz_del.png"))
			&& SpriteCosmetics.equipped(SpriteCosmetics.Slot.HEAD).isEmpty()), "");
	ctx.runOnClient(mc -> {
		OemerConfig.get().crosshairSelection = "zz_del.png";
		OwnFiles.crosshair("zz_del.png");
	});
	check("delete-crosshair", ctx.computeOnClient(mc -> !Files.exists(Crosshair.folder().resolve("zz_del.png"))
			&& OemerConfig.get().crosshairSelection.equals("design:0")), "");
	ctx.runOnClient(mc -> OwnFiles.schematic("zz_del.litematic"));
	check("delete-schematic", ctx.computeOnClient(mc -> !Files.exists(MaterialList.folder().resolve("zz_del.litematic"))), "");
	check("delete-safe-path", ctx.computeOnClient(mc -> !OwnFiles.remove(Looks.folder(), "../oemerclient.json") && !OwnFiles.remove(Looks.folder(), "a/b.png")), "");
	check("folder-create-delete", ctx.computeOnClient(mc -> {
		int n = Folders.count();
		Folders.create("Testordner", false);
		boolean made = Folders.count() == n + 1 && Folders.active() == n && Folders.activeName().equals("Testordner");
		Folders.rename(n, "Umbenannt");
		boolean renamed = Folders.name(n).equals("Umbenannt");
		boolean keepActive = !Folders.delete(n); // aktiven Ordner darf man nicht löschen
		Folders.switchTo(0);
		boolean del = Folders.delete(n);
		return made && renamed && keepActive && del && Folders.count() == n && Folders.active() == 0;
	}), "");

	// ---------------------------------------------- Spotify (ohne Konto: nur prüfen, was offline geht)
		check("spotify-pkce", ctx.computeOnClient(mc -> {
			try {
				return Spotify.challenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk").equals("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
			} catch (Exception e) {
				return false;
			}
		}), "");
		check("spotify-status", ctx.computeOnClient(mc -> Spotify.status() == Spotify.Status.NO_CLIENT_ID), "");
		ctx.setScreen(() -> new SpotifyScreen(new OmerScreen(null)));
		ctx.waitTicks(3);
		ctx.takeScreenshot("11e-spotify-screen");
		click(ctx, "‹ Zurück");

		// ---------------------------------------------- Totem-, Crosshair- und Cosmetic-Editor
		ctx.setScreen(() -> new CapeEditorScreen(new OmerScreen(null), CapeEditorScreen.Mode.TOTEM));
		ctx.waitTicks(3);
		ctx.runOnClient(mc -> {
			if (mc.gui.screen() instanceof CapeEditorScreen ed) {
				// kleines Herz
				int[][] heart = {{4,4},{5,3},{6,3},{7,4},{8,4},{9,3},{10,3},{11,4},{3,5},{12,5},{3,6},{12,6},{4,7},{11,7},{5,8},{10,8},{6,9},{9,9},{7,10},{8,10}};
				for (int[] p : heart) ed.paintForTest(p[0], p[1], 0xFFFF4F9A, CapeEditorScreen.Tool.PINSEL);
				ed.paintForTest(7, 6, 0xFFFF8FC7, CapeEditorScreen.Tool.EIMER);
			}
		});
		ctx.waitTicks(2);
		ctx.takeScreenshot("12b-totem-editor");
		ctx.runOnClient(mc -> {
			if (mc.gui.screen() instanceof CapeEditorScreen ed) ed.saveForTest();
		});
		String tsel = ctx.computeOnClient(mc -> OemerConfig.get().totemSelection);
		check("totem-editor-saves", tsel.startsWith("Mein Totem") && ctx.computeOnClient(mc -> OemerConfig.get().totemMode == 0), tsel);

		ctx.setScreen(() -> new CapeEditorScreen(new OmerScreen(null), CapeEditorScreen.Mode.CROSSHAIR));
		ctx.waitTicks(3);
		ctx.runOnClient(mc -> {
			if (mc.gui.screen() instanceof CapeEditorScreen ed) {
				for (int i = 2; i <= 12; i++) {
					if (i < 6 || i > 8) {
						ed.paintForTest(i, 7, 0xFFFFFFFF, CapeEditorScreen.Tool.PINSEL);
						ed.paintForTest(7, i, 0xFFFFFFFF, CapeEditorScreen.Tool.PINSEL);
					}
				}
				ed.paintForTest(7, 7, 0xFFFF4F9A, CapeEditorScreen.Tool.PINSEL);
				ed.saveForTest();
			}
		});
		ctx.waitTicks(2);
		ctx.takeScreenshot("12c-crosshair-editor");
		String csel = ctx.computeOnClient(mc -> OemerConfig.get().crosshairSelection);
		check("crosshair-editor-saves", csel.startsWith("Mein Crosshair") && ctx.computeOnClient(mc -> Crosshair.active()), csel);

		ctx.setScreen(() -> new CapeEditorScreen(new OmerScreen(null), CapeEditorScreen.Mode.COSMETIC));
		ctx.waitTicks(3);
		ctx.runOnClient(mc -> {
			if (mc.gui.screen() instanceof CapeEditorScreen ed) {
				// kleiner Stern
				int[][] star = {{7,1},{8,1},{7,2},{8,2},{6,3},{9,3},{1,5},{2,5},{3,5},{4,5},{5,5},{6,5},{9,5},{10,5},{11,5},{12,5},{13,5},{14,5},
						{3,6},{12,6},{4,7},{11,7},{5,8},{10,8},{4,9},{11,9},{3,10},{7,10},{8,10},{12,10},{2,11},{6,11},{9,11},{13,11},{2,12},{5,12},{10,12},{13,12}};
				// gefüllter Stern Zeile für Zeile
				String[] rows = {
						"       ##       ", "       ##       ", "      ####      ", "      ####      ",
						"##############  ", " ############   ", "  ##########    ", "   ########     ",
						"   ########     ", "  ####  ####    ", "  ###    ###    ", " ##        ##   "};
				for (int y = 0; y < rows.length; y++) {
					for (int x = 0; x < rows[y].length(); x++) {
						if (rows[y].charAt(x) == '#') ed.paintForTest(x, y + 2, (y < 4 ? 0xFFFFE066 : 0xFFFFC21A), CapeEditorScreen.Tool.PINSEL);
					}
				}
				ed.saveForTest();
			}
		});
		ctx.waitTicks(2);
		ctx.takeScreenshot("12d-cosmetic-editor");
		boolean cosSaved = ctx.computeOnClient(mc -> CustomCosmetics.files().stream().anyMatch(f -> f.startsWith("Mein Cosmetic"))
				&& SpriteCosmetics.anyEquipped());
		check("cosmetic-editor-saves", cosSaved, "");
		ctx.setScreen(() -> new OmerScreen(new TitleScreen()));
		ctx.waitTicks(3);

		// ---------------------------------------------- Cape-Editor
		click(ctx, "Skin");
		click(ctx, "Cape");
		click(ctx, "Cape-Editor");
		check("editor-opens", ctx.computeOnClient(mc -> mc.gui.screen() instanceof CapeEditorScreen), "");
		ctx.runOnClient(mc -> {
			if (mc.gui.screen() instanceof CapeEditorScreen ed) {
				var cv = ed.canvas();
				// schwarzer Hintergrund, rosa Streifen, weißes Ö-ähnliches Muster
				ed.paintForTest(0, 0, 0xFF0B0B0F, CapeEditorScreen.Tool.EIMER);
				for (int y = 0; y < cv.height; y++) {
					ed.paintForTest(0, y, 0xFFFF8FC7, CapeEditorScreen.Tool.PINSEL);
					ed.paintForTest(cv.width - 1, y, 0xFFFF8FC7, CapeEditorScreen.Tool.PINSEL);
				}
				int[][] o = {{3, 5}, {4, 4}, {5, 4}, {6, 5}, {6, 6}, {6, 7}, {6, 8}, {5, 9}, {4, 9}, {3, 8}, {3, 7}, {3, 6}, {3, 2}, {6, 2}};
				for (int[] p : o) ed.paintForTest(p[0], p[1], 0xFFFFFFFF, CapeEditorScreen.Tool.PINSEL);
				for (int x = 2; x < 8; x++) ed.paintForTest(x, 12, 0xFFFF8FC7, CapeEditorScreen.Tool.PINSEL);
			}
		});
		ctx.waitTicks(3);
		ctx.takeScreenshot("12-cape-editor");
		ctx.runOnClient(mc -> {
			if (mc.gui.screen() instanceof CapeEditorScreen ed) ed.saveForTest();
		});
		ctx.waitTicks(3);
		String sel = ctx.computeOnClient(mc -> OemerConfig.get().capeSelection);
		boolean saved = ctx.computeOnClient(mc -> Files.isRegularFile(CapeManager.folder().resolve(OemerConfig.get().capeSelection)));
		check("editor-saves", sel.startsWith("Mein Cape") && saved, sel);
		ctx.takeScreenshot("13-cape-editor-gespeichert");
		click(ctx, "‹ Zurück");
		ctx.takeScreenshot("14-skins-cape-eigenes");
		click(ctx, "Fertig");
		check("menu-closes", ctx.computeOnClient(mc -> mc.gui.screen() instanceof TitleScreen), "");

		// ---------------------------------------------- Welt
		try (TestSingleplayerContext sp = ctx.worldBuilder().create()) {
			check("loading-level-drawn", OmerLoading.levelFrames > 0 || OmerLoading.progressFrames > 0,
					"level=" + OmerLoading.levelFrames + " progress=" + OmerLoading.progressFrames);
			sp.getConnection().waitForChunksRender();
			sp.getServer().runCommand("time set midnight");
			ctx.waitTicks(20);

			int[] p = ctx.computeOnClient(mc -> new int[]{
					(int) Math.floor(mc.player.getX()), (int) Math.floor(mc.player.getY()), (int) Math.floor(mc.player.getZ())});
			int x = p[0], y = p[1], z = p[2];
			sp.getServer().runCommand("fill " + (x - 4) + " " + y + " " + (z - 4) + " " + (x + 4) + " " + (y + 5) + " " + (z + 8) + " air");
			sp.getServer().runCommand("fill " + (x - 4) + " " + (y - 1) + " " + (z + 4) + " " + (x + 4) + " " + (y + 5) + " " + (z + 4) + " stone");
			ctx.runOnClient(mc -> {
				mc.player.setYRot(0);
				mc.player.setXRot(0);
			});
			sp.getConnection().waitForChunksRender();
			ctx.waitTicks(10);
			ctx.takeScreenshot("20-welt-nacht");

			// ------------------------------------------ Fullbright
			ctx.getInput().pressKey(InputConstants.KEY_G);
			ctx.waitTicks(5);
			check("fullbright-key", ctx.computeOnClient(mc -> OemerConfig.get().fullbright), "");
			ctx.takeScreenshot("21-fullbright");

			// ------------------------------------------ Free Cam
			double[] player0 = ctx.computeOnClient(mc -> new double[]{mc.player.getX(), mc.player.getY(), mc.player.getZ()});
			ctx.getInput().pressKey(InputConstants.KEY_F4);
			ctx.waitTicks(3);
			check("freecam-on", ctx.computeOnClient(mc -> Freecam.isEnabled() && mc.getCameraEntity() instanceof FreeCamera), "");
			ctx.getInput().holdKeyFor(o -> o.keyUp, 40);
			ctx.waitTicks(5);
			double[] cam = ctx.computeOnClient(mc -> Freecam.isEnabled()
					? new double[]{Freecam.camera().getX(), Freecam.camera().getY(), Freecam.camera().getZ()}
					: new double[]{0, 0, 0});
			double[] player1 = ctx.computeOnClient(mc -> new double[]{mc.player.getX(), mc.player.getY(), mc.player.getZ()});
			String camInfo = String.format("cam z=%.2f, wall z=%d, start z=%.2f", cam[2], z + 4, player0[2]);
			check("freecam-moves", cam[2] > player0[2] + 1.5, camInfo);
			check("freecam-collision", cam[2] < z + 4.0, camInfo);
			check("player-stays", Math.abs(player1[0] - player0[0]) < 0.3 && Math.abs(player1[2] - player0[2]) < 0.3,
					String.format("player moved %.2f / %.2f", player1[0] - player0[0], player1[2] - player0[2]));
			ctx.getInput().pressKey(InputConstants.KEY_F4);
			ctx.waitTicks(3);
			check("freecam-off", ctx.computeOnClient(mc -> !Freecam.isEnabled() && mc.getCameraEntity() == mc.player), "");

			// ------------------------------------------ Cape aus dem Editor
			ctx.runOnClient(mc -> {
				OemerConfig.get().customCape = true;
				CapeManager.invalidate();
			});
			ctx.waitTicks(3);
			String capePath = ctx.computeOnClient(mc -> {
				var cape = mc.player.getSkin().cape();
				return cape == null ? "null" : cape.texturePath().toString();
			});
			check("cape-from-editor", capePath.startsWith("oemerclient:cape/"), capePath);
			shotFreecam(ctx, 0, 0.6, -2.6, 0, 15, "22-cape-editor-im-spiel");

			// ------------------------------------------ Eigene Bild-Cosmetics (Flügel, Kopf, Begleiter)
			ctx.runOnClient(mc -> {
				OemerConfig c = OemerConfig.get();
				c.cosmeticsOn = true;
				c.customCape = false;
				c.equipped.clear();
				c.equipped.put("BACK", "custom:test-fluegel.png");
			});
			ctx.waitTicks(20);
			check("cosmetic-wings-equipped", ctx.computeOnClient(mc ->
					SpriteCosmetics.find(SpriteCosmetics.equipped(SpriteCosmetics.Slot.BACK), SpriteCosmetics.Slot.BACK) != null), "");
			shotFreecam(ctx, 0, 0.9, -3.0, 0, 10, "23-cosmetics-fluegel-hinten");
			shotFreecam(ctx, 2.6, 0.9, -1.0, 69, 8, "23b-cosmetics-fluegel-seite");
			shotFreecam(ctx, 0, 0.9, 3.0, 180, 10, "24-cosmetics-fluegel-vorne");
			ctx.runOnClient(mc -> {
				OemerConfig c = OemerConfig.get();
				c.equipped.put("HEAD", "custom:test-stern.png");
				c.equipped.put("COMPANION", "custom:test-stern.png");
			});
			ctx.waitTicks(10);
			shotFreecam(ctx, 0, 1.2, 3.2, 180, 12, "25-cosmetics-kopf-begleiter");
			ctx.runOnClient(mc -> {
				OemerConfig.get().equipped.clear();
				OemerConfig.get().freecam = false;
				OemerConfig.get().customCape = true;
			});
			ctx.waitTicks(3);

			// ------------------------------------------ Crosshair im Spiel
			ctx.waitTicks(3);
			ctx.takeScreenshot("27b-crosshair-eigenes");
			ctx.runOnClient(mc -> {
				OemerConfig.get().crosshairSelection = "design:3";
				OemerConfig.get().crosshairColor = 2;
				OemerConfig.get().crosshairSize = 2;
			});
			ctx.waitTicks(3);
			ctx.takeScreenshot("27c-crosshair-design");

			// ------------------------------------------ Kit-HUD + Material List
			sp.getServer().runCommand("give @a totem_of_undying 3");
			sp.getServer().runCommand("give @a end_crystal 32");
			sp.getServer().runCommand("give @a obsidian 64");
			sp.getServer().runCommand("give @a oak_planks 64");
			sp.getServer().runCommand("give @a stone_bricks 128");
			ctx.waitTicks(10);
			ctx.runOnClient(mc -> {
				OemerConfig c = OemerConfig.get();
				c.infoHudType = 1;
				c.kitHud = true;
				c.kitHudCorner = 0;
				c.schematic = "haus.litematic";
				c.materialList = true;
				c.materialListCorner = 1;
				MaterialList.reload();
			});
			ctx.waitTicks(5);
			int totems = ctx.computeOnClient(mc -> MaterialList.have(Items.TOTEM_OF_UNDYING));
			check("kit-count", totems == 3, "totems=" + totems);
			int entries = ctx.computeOnClient(mc -> MaterialList.entries().size());
			check("material-entries", entries == 8, "entries=" + entries + " " + ctx.computeOnClient(mc -> MaterialList.error()));
			ctx.takeScreenshot("28-hud-kit-material");

			ctx.setScreen(() -> new MaterialListScreen(null));
			ctx.waitTicks(3);
			ctx.runOnClient(mc -> {
				var first = MaterialList.entries().get(0);
				if (!MaterialList.isDone(first)) MaterialList.toggleDone(first);
			});
			ctx.waitTicks(2);
			check("material-done", ctx.computeOnClient(mc -> MaterialList.isDone(MaterialList.entries().get(0))), "");
			ctx.takeScreenshot("29-material-list-screen");
			ctx.setScreen(() -> null);
			ctx.waitTicks(3);

			// ------------------------------------------ Kiste markieren (Sneaken + Rechtsklick mit Spitzhacke) und mitzählen
			BlockPos chest = new BlockPos(x, y + 1, z + 2);
			sp.getServer().runCommand("setblock " + chest.getX() + " " + chest.getY() + " " + chest.getZ() + " chest");
			sp.getServer().runCommand("item replace block " + chest.getX() + " " + chest.getY() + " " + chest.getZ() + " container.0 with oak_planks 64");
			sp.getServer().runCommand("item replace block " + chest.getX() + " " + chest.getY() + " " + chest.getZ() + " container.1 with stone_bricks 32");
			sp.getServer().runCommand("item replace entity @a weapon.mainhand with diamond_pickaxe");
			ctx.runOnClient(mc -> {
				OemerConfig.get().chestSearch = true;
				OemerConfig.get().searchItems = new java.util.ArrayList<>(java.util.List.of("minecraft:stone_bricks"));
				mc.player.setYRot(0);
				mc.player.setXRot(0);
			});
			ctx.waitTicks(10);
			int planksBefore = ctx.computeOnClient(mc -> MaterialList.haveTotal(Items.OAK_PLANKS));
			ctx.getInput().holdKey(o -> o.keyShift);
			ctx.waitTicks(3);
			ctx.getInput().pressMouse(InputConstants.MOUSE_BUTTON_RIGHT);
			ctx.waitTicks(3);
			ctx.getInput().releaseKey(o -> o.keyShift);
			ctx.waitTicks(3);
			boolean marked = ctx.computeOnClient(mc -> ChestMarker.find(chest) != null);
			check("chest-mark", marked, "hit=" + ctx.computeOnClient(mc -> String.valueOf(mc.hitResult == null ? null : mc.hitResult.getLocation())));
			if (!marked) ctx.runOnClient(mc -> ChestMarker.toggle(chest));
			ctx.getInput().pressMouse(InputConstants.MOUSE_BUTTON_RIGHT);
			ctx.waitTicks(10);
			ctx.takeScreenshot("29b-markierte-kiste-offen");
			ctx.runOnClient(mc -> com.oemer.client.feature.ChestSearch.query = "oak");
			ctx.waitTicks(3);
			ctx.takeScreenshot("29d-chest-search-in-kiste");
			ctx.setScreen(() -> null);
			ctx.waitTicks(5);
			check("chest-search-known", ctx.computeOnClient(mc -> com.oemer.client.feature.ChestSearch.knownChests() > 0), "");
			check("chest-search-hit", ctx.computeOnClient(mc -> com.oemer.client.feature.ChestSearch.hits(mc.player.position()).contains(chest)), "");
			ctx.setScreen(() -> new com.oemer.client.gui.ChestSearchScreen(null));
			ctx.waitTicks(5);
			ctx.takeScreenshot("29e-chest-search-items");
			ctx.setScreen(() -> null);
			ctx.waitTicks(3);
			int planksAfter =ctx.computeOnClient(mc -> MaterialList.haveTotal(Items.OAK_PLANKS));
			check("chest-count", planksAfter == planksBefore + 64, planksBefore + " -> " + planksAfter);
			ctx.runOnClient(mc -> {
				OemerConfig.get().freecam = true;
			});
			shotFreecam(ctx, 2.5, 1.6, -1.0, 40, 12, "29c-kiste-leuchtet");
			ctx.runOnClient(mc -> OemerConfig.get().freecam = false);
			ctx.waitTicks(3);
			sp.getServer().runCommand("setblock " + chest.getX() + " " + chest.getY() + " " + chest.getZ() + " air");

			// ------------------------------------------ Ordner: Tasten gelten fuer alle Ordner (Standard), Rest + Mods pro Ordner
			ctx.runOnClient(mc -> {
				OemerConfig.get().sharedKeys = true;
				Folders.switchTo(0);
				if (Folders.count() < 2) Folders.create("Ordner 2", false);
				Folders.switchTo(0);
				mc.options.fov().set(70);
				OemerConfig.get().noFog = false;
				Folders.switchTo(1);
				mc.options.fov().set(100);
				OemerConfig.get().noFog = true; // Mods sind pro Ordner
				// "Taste in den normalen Einstellungen aendern" -> muss in jedem Ordner gelten
				mc.options.keyDrop.setKey(InputConstants.getKey("key.keyboard.r"));
				net.minecraft.client.KeyMapping.resetMapping();
				Folders.switchTo(0);
			});
			ctx.waitTicks(3);
			String first = ctx.computeOnClient(mc -> mc.options.keyDrop.saveString() + "|" + mc.options.fov().get() + "|" + OemerConfig.get().noFog);
			check("folder-keys-shared", first.equals("key.keyboard.r|70|false"), first);
			ctx.runOnClient(mc -> Folders.switchTo(1));
			ctx.waitTicks(3);
			String second = ctx.computeOnClient(mc -> mc.options.keyDrop.saveString() + "|" + mc.options.fov().get() + "|" + OemerConfig.get().noFog);
			check("folder-own-settings-and-mods", second.equals("key.keyboard.r|100|true"), second);
			// Tasten pro Ordner
			ctx.runOnClient(mc -> {
				OemerConfig.get().sharedKeys = false;
				mc.options.keyDrop.setKey(InputConstants.getKey("key.keyboard.q"));
				net.minecraft.client.KeyMapping.resetMapping();
				Folders.switchTo(0);
				mc.options.keyDrop.setKey(InputConstants.getKey("key.keyboard.g"));
				net.minecraft.client.KeyMapping.resetMapping();
				Folders.switchTo(1);
			});
			ctx.waitTicks(3);
			String perFolder = ctx.computeOnClient(mc -> mc.options.keyDrop.saveString());
			check("folder-keys-per-folder", perFolder.equals("key.keyboard.q"), perFolder);
			// Neuer Ordner "wie frisches Minecraft"
			ctx.runOnClient(mc -> {
				OemerConfig.get().sharedKeys = true;
				Folders.switchTo(0);
				mc.options.fov().set(95);
				OemerConfig.get().noFog = true;
				Folders.create("Frisch", true);
			});
			ctx.waitTicks(5);
			String fresh = ctx.computeOnClient(mc -> mc.options.fov().get() + "|" + OemerConfig.get().noFog + "|" + Folders.activeName());
			check("folder-fresh-like-new", fresh.equals("70|false|Frisch"), fresh);
			ctx.takeScreenshot("29a-ordner-frisch");
			ctx.runOnClient(mc -> Folders.switchTo(0));
			ctx.waitTicks(5);
			String back = ctx.computeOnClient(mc -> mc.options.fov().get() + "|" + OemerConfig.get().noFog);
			check("folder-back-to-first", back.equals("95|true"), back);
			ctx.runOnClient(mc -> {
				Folders.delete(Folders.count() - 1);
				mc.options.keyDrop.setKey(InputConstants.getKey("key.keyboard.q"));
				net.minecraft.client.KeyMapping.resetMapping();
				mc.options.fov().set(70);
				OemerConfig.get().noFog = false;
				Folders.saveActive();
			});
			ctx.waitTicks(3);

			// ------------------------------------------ Mods
			// Zoom
			ctx.getInput().holdKey(InputConstants.KEY_C);
			ctx.waitTicks(15);
			double zoom = ctx.computeOnClient(mc -> Zoom.factor());
			check("zoom", zoom > 3.0, String.format("%.2f", zoom));
			ctx.takeScreenshot("40-zoom");
			ctx.getInput().releaseKey(InputConstants.KEY_C);
			ctx.waitTicks(10);
			// Wetter aus
			sp.getServer().runCommand("weather thunder");
			ctx.waitTicks(40);
			ctx.runOnClient(mc -> OemerConfig.get().noWeather = true);
			ctx.waitTicks(2);
			check("weather-off", ctx.computeOnClient(mc -> mc.level.getRainLevel(1f) == 0f), "");
			sp.getServer().runCommand("weather clear");
			// TNT Timer + Note Block Tuner
			ctx.runOnClient(mc -> {
				OemerConfig.get().tntTimer = true;
				OemerConfig.get().noteTuner = true;
				OemerConfig.get().fullbright = true;
			});
			sp.getServer().runCommand("setblock " + x + " " + (y + 1) + " " + (z + 2) + " note_block[note=7]");
			sp.getServer().runCommand("summon tnt " + (x + 1.5) + " " + y + " " + (z + 3.0) + " {fuse:200}");
			ctx.waitTicks(20);
			ctx.takeScreenshot("41-tnt-timer-note-tuner");
			sp.getServer().runCommand("kill @e[type=tnt]");
			sp.getServer().runCommand("setblock " + x + " " + (y + 1) + " " + (z + 2) + " air");
			// AppleSkin + Smaller Totem + Low Shield
			ctx.runOnClient(mc -> {
				OemerConfig c = OemerConfig.get();
				c.appleSkin = true;
				c.smallerTotem = true;
				c.lowShield = true;
			});
			sp.getServer().runCommand("effect give @a hunger 3 200");
			ctx.waitTicks(70);
			sp.getServer().runCommand("item replace entity @a weapon.mainhand with cooked_beef 5");
			sp.getServer().runCommand("item replace entity @a weapon.offhand with shield");
			ctx.waitTicks(10);
			ctx.takeScreenshot("42-appleskin-schild");
			sp.getServer().runCommand("item replace entity @a weapon.mainhand with totem_of_undying");
			ctx.waitTicks(10);
			ctx.takeScreenshot("43-smaller-totem");
			// Shulker Box Tooltip (Daten)
			boolean shulker = ctx.computeOnClient(mc -> {
				OemerConfig.get().shulkerTooltip = true;
				ItemStack box = new ItemStack(Items.SHULKER_BOX);
				box.set(DataComponents.CONTAINER, ItemContainerContents.fromItems(List.of(new ItemStack(Items.TOTEM_OF_UNDYING, 1), new ItemStack(Items.END_CRYSTAL, 64))));
				return ShulkerPreview.of(box) != null;
			});
			check("shulker-tooltip", shulker, "");
			// Low Fire
			ctx.runOnClient(mc -> OemerConfig.get().lowFire = false);
			sp.getServer().runCommand("setblock " + x + " " + (y - 1) + " " + z + " netherrack");
			sp.getServer().runCommand("setblock " + x + " " + y + " " + z + " fire");
			ctx.waitTicks(40);
			ctx.takeScreenshot("44a-feuer-normal");
			ctx.runOnClient(mc -> OemerConfig.get().lowFire = true);
			ctx.waitTicks(3);
			ctx.takeScreenshot("44-low-fire");
			ctx.runOnClient(mc -> OemerConfig.get().lowFireHide = true);
			ctx.waitTicks(3);
			ctx.takeScreenshot("44b-low-fire-ganz-aus");
			ctx.runOnClient(mc -> OemerConfig.get().lowFireHide = false);
			sp.getServer().runCommand("setblock " + x + " " + y + " " + z + " air");
			sp.getServer().runCommand("setblock " + x + " " + (y - 1) + " " + z + " grass_block");
			sp.getServer().runCommand("effect give @a fire_resistance 30 1");
			// Grafik-Stufen
			ctx.runOnClient(mc -> GraphicsPresets.apply(1));
			check("graphics-low", ctx.computeOnClient(mc -> mc.options.renderDistance().get() == 6), "");
			ctx.runOnClient(mc -> GraphicsPresets.apply(3));
			// Distant Horizons
			check("distant-horizons-loaded", ctx.computeOnClient(mc -> DistantHorizonsBridge.installed()), "");
			// Textur-Mods: Clear Glass, Dark GUI, NoBedrock
			sp.getServer().runCommand("fill " + (x - 2) + " " + (y) + " " + (z + 3) + " " + (x + 2) + " " + (y + 2) + " " + (z + 3) + " glass");
			sp.getServer().runCommand("setblock " + (x - 1) + " " + (y + 1) + " " + (z + 3) + " pink_stained_glass");
			sp.getServer().runCommand("setblock " + (x + 1) + " " + (y + 1) + " " + (z + 3) + " bedrock");
			// Netherportal (Obsidian-Rahmen + Portal) für Transparente Netherportale
			sp.getServer().runCommand("fill " + (x - 2) + " " + (y - 1) + " " + (z + 2) + " " + (x + 1) + " " + (y + 3) + " " + (z + 2) + " obsidian");
			sp.getServer().runCommand("fill " + (x - 1) + " " + y + " " + (z + 2) + " " + x + " " + (y + 2) + " " + (z + 2) + " nether_portal[axis=x]");
			ctx.waitTicks(10);
			ctx.takeScreenshot("45-glas-vorher");
			ctx.runOnClient(mc -> {
				OemerConfig c = OemerConfig.get();
				c.clearGlass = true;
				c.darkGui = true;
				c.noBedrock = true;
				c.clearPortal = true;
				c.portalLevel = 1;
				LooksPack.apply(mc);
			});
			ctx.waitFor(mc -> mc.gui.overlay() == null, 1200);
			ctx.waitTicks(20);
			check("portal-texture-faded", ctx.computeOnClient(mc -> {
				try {
					var img = javax.imageio.ImageIO.read(mc.getResourcePackDirectory().resolve(LooksPack.FOLDER)
							.resolve("assets/minecraft/textures/block/nether_portal.png").toFile());
					int max = 0;
					for (int yy = 0; yy < img.getHeight(); yy++) for (int xx = 0; xx < img.getWidth(); xx++) max = Math.max(max, img.getRGB(xx, yy) >>> 24);
					return max > 0 && max <= 100;
				} catch (Exception e) {
					return false;
				}
			}), "");
			check("dark-gui-textures", ctx.computeOnClient(mc -> PackTweaks.countDark(mc)) > 20, "");
			check("pack-tweaks-written", ctx.computeOnClient(mc -> Files.isRegularFile(mc.getResourcePackDirectory()
					.resolve(LooksPack.FOLDER).resolve("assets/minecraft/textures/block/bedrock.png"))), "");
			ctx.takeScreenshot("46-clear-glass-nobedrock");
			ctx.runOnClient(mc -> mc.options.setCameraType(net.minecraft.client.CameraType.FIRST_PERSON));
			ctx.setScreen(() -> new net.minecraft.client.gui.screens.inventory.InventoryScreen(Minecraft.getInstance().player));
			ctx.waitTicks(5);
			ctx.takeScreenshot("47-dark-gui-inventar");
			ctx.setScreen(() -> null);
			ctx.runOnClient(mc -> {
				OemerConfig c = OemerConfig.get();
				c.clearGlass = false;
				c.darkGui = false;
				c.noBedrock = false;
				c.clearPortal = false;
				c.fullbright = true;
			});
			sp.getServer().runCommand("fill " + (x - 2) + " " + (y - 1) + " " + (z + 2) + " " + (x + 1) + " " + (y + 3) + " " + (z + 2) + " air");

			// ------------------------------------------ No Explosion Particles (nur die Wolken fehlen)
			boolean[] expl = new boolean[2];
			ctx.runOnClient(mc -> {
				OemerConfig.get().noExplosionParticles = false;
				expl[0] = mc.particleEngine.createParticle(net.minecraft.core.particles.ParticleTypes.EXPLOSION, x, y + 2, z + 6, 0, 0, 0) != null;
				OemerConfig.get().noExplosionParticles = true;
				expl[1] = mc.particleEngine.createParticle(net.minecraft.core.particles.ParticleTypes.EXPLOSION, x, y + 2, z + 6, 0, 0, 0) == null
						&& mc.particleEngine.createParticle(net.minecraft.core.particles.ParticleTypes.EXPLOSION_EMITTER, x, y + 2, z + 6, 0, 0, 0) == null;
				OemerConfig.get().noExplosionParticles = false;
			});
			check("explosion-particles-normal", expl[0], "");
			check("no-explosion-particles", expl[1], "");

			// ------------------------------------------ Own Custom Name (Farbe, Verlauf, Rainbow)
			boolean[] nm = new boolean[8];
			ctx.runOnClient(mc -> {
				OemerConfig c = OemerConfig.get();
				c.customName = true;
				c.customNameText = "ÖmerKing";
				c.nameMode = 0;
				c.nameColor1 = 9;
				nm[0] = mc.player.getDisplayName().getString().equals("ÖmerKing");
				var one = NameStyle.display().toFlatList(net.minecraft.network.chat.Style.EMPTY);
				nm[1] = one.size() == 8 && one.stream().allMatch(s -> s.getStyle().getColor().getValue() == NameStyle.COLORS[9]);
				c.nameMode = 1;
				c.nameColor1 = 2;
				c.nameColor2 = 7;
				var grad = NameStyle.display().toFlatList(net.minecraft.network.chat.Style.EMPTY);
				nm[2] = grad.get(0).getStyle().getColor().getValue() == NameStyle.COLORS[2] && grad.get(7).getStyle().getColor().getValue() == NameStyle.COLORS[7];
				c.nameMode = 2;
				var rb = NameStyle.display().toFlatList(net.minecraft.network.chat.Style.EMPTY);
				nm[3] = rb.get(0).getStyle().getColor().getValue() != rb.get(4).getStyle().getColor().getValue();
				String real = mc.getUser().getName();
				var chat = NameStyle.replaceInChat(net.minecraft.network.chat.Component.translatable("chat.type.text",
						net.minecraft.network.chat.Component.literal(real), "Hallo"));
				nm[4] = chat.getString().contains("ÖmerKing") && !chat.getString().contains(real) && chat.getString().contains("Hallo");
				var info = mc.getConnection().getPlayerInfo(mc.player.getUUID());
				nm[5] = info != null && mc.gui.hud.getTabList().getNameForDisplay(info).getString().endsWith("ÖmerKing");
				c.nameInChat = false;
				nm[6] = NameStyle.replaceInChat(net.minecraft.network.chat.Component.literal("<" + real + "> hi")).getString().contains(real);
				c.nameInChat = true;
				c.customName = false;
				nm[7] = mc.player.getDisplayName().getString().equals(real);
				c.customName = true;
			});
			check("name-display", nm[0], "");
			check("name-one-color", nm[1], "");
			check("name-gradient", nm[2], "");
			check("name-rainbow", nm[3], "");
			check("name-chat", nm[4], "");
			check("name-tablist", nm[5], "");
			check("name-chat-off", nm[6], "");
			check("name-off-real", nm[7], "");
			ctx.runOnClient(mc -> {
				OemerConfig c = OemerConfig.get();
				c.nameMode = 1;
				c.nameColor1 = 8;
				c.nameColor2 = 9;
				c.nameBold = true;
				mc.gui.hud.getChat().addPlayerMessage(net.minecraft.network.chat.Component.translatable("chat.type.text",
						net.minecraft.network.chat.Component.literal(mc.getUser().getName()), "Hallo Leute, mein Name ist jetzt bunt!"), null, null);
				mc.options.setCameraType(net.minecraft.client.CameraType.THIRD_PERSON_BACK);
			});
			ctx.waitTicks(10);
			ctx.getInput().holdKey(o -> o.keyPlayerList);
			ctx.waitTicks(5);
			ctx.takeScreenshot("48-eigener-name-tab-chat");
			ctx.getInput().releaseKey(o -> o.keyPlayerList);
			ctx.runOnClient(mc -> mc.options.setCameraType(net.minecraft.client.CameraType.THIRD_PERSON_FRONT));
			ctx.waitTicks(10);
			ctx.takeScreenshot("49-eigener-name-schild");
			// 8.2: eigenes Logo neben dem Namen
			var logoImg = new java.awt.image.BufferedImage(16, 16, java.awt.image.BufferedImage.TYPE_INT_ARGB);
			var lg = logoImg.createGraphics();
			lg.setColor(new java.awt.Color(0x1DB954));
			lg.fillOval(0, 0, 16, 16);
			lg.setColor(java.awt.Color.BLACK);
			lg.setStroke(new java.awt.BasicStroke(2f));
			lg.drawArc(3, 4, 10, 8, 20, 140);
			lg.drawArc(4, 7, 8, 5, 20, 140);
			lg.dispose();
			try {
				Files.createDirectories(NameShare.folder());
				javax.imageio.ImageIO.write(logoImg, "png", NameShare.folder().resolve("Mein Logo test.png").toFile());
			} catch (java.io.IOException ex) {
				check("logo-file-written", false, ex.toString());
			}
			ctx.runOnClient(mc -> {
				OemerConfig c = OemerConfig.get();
				c.nameLogo = "Mein Logo test.png";
				c.nameLogoOn = true;
				NameShare.invalidate();
				NameShare.drawn = 0;
			});
			ctx.waitTicks(15);
			check("logo-own-texture", ctx.computeOnClient(mc -> NameShare.logoOf(mc.getUser().getProfileId()) != null), "");
			check("logo-own-png", NameShare.ownPng() != null && NameShare.ownPng().length > 20 && NameShare.ownPng().length < 5500, "");
			check("logo-own-drawn", NameShare.drawn > 0, "drawn=" + NameShare.drawn);
			check("name-share-json", NameShare.ownJson() != null && NameShare.ownJson().contains("\"m\":1"), "" + NameShare.ownJson());
			ctx.takeScreenshot("49b-eigenes-logo-schild");
			ctx.runOnClient(mc -> {
				OemerConfig c = OemerConfig.get();
				c.shareName = false;
			});
			check("name-share-off", NameShare.ownJson() == null, "");
			ctx.runOnClient(mc -> OemerConfig.get().shareName = true);
			ctx.runOnClient(mc -> {
				mc.options.setCameraType(net.minecraft.client.CameraType.FIRST_PERSON);
				OemerConfig.get().customName = false;
			});
			check("logo-needs-custom-name", ctx.computeOnClient(mc -> NameShare.ownPng() == null), "");
			ctx.runOnClient(mc -> OemerConfig.get().customName = true);
			OmerScreen.sectionForTest("MODS", "customname");
			ctx.setScreen(() -> new OmerScreen(null));
			ctx.waitTicks(15);
			ctx.takeScreenshot("49c-menue-name-logo");
			ctx.setScreen(() -> null);
			ctx.runOnClient(mc -> OemerConfig.get().customName = false);

			// ------------------------------------------ Sounds + Totem (Ressourcenpaket)
			ctx.runOnClient(mc -> {
				OemerConfig c = OemerConfig.get();
				c.customSounds = true;
				c.soundSelection.put("treffer", "beep.ogg");
				c.customTotem = true;
				c.totemSelection = "test-totem.png";
				LooksPack.apply(mc);
			});
			ctx.waitFor(mc -> mc.gui.overlay() == null, 1200);
			ctx.waitTicks(10);
			boolean packOn = ctx.computeOnClient(mc -> mc.getResourcePackRepository().getSelectedIds().contains(LooksPack.PACK_ID));
			String compat = ctx.computeOnClient(mc -> {
				var pack = mc.getResourcePackRepository().getPack(LooksPack.PACK_ID);
				return pack == null ? "kein Pack" : String.valueOf(pack.getCompatibility());
			});
			check("looks-pack-active", packOn, compat);
			check("looks-pack-compatible", compat.equals("COMPATIBLE"), compat);
			String json = ctx.computeOnClient(mc -> {
				try {
					return Files.readString(LooksPack.soundsJson(mc));
				} catch (Exception e) {
					return "fehlt";
				}
			});
			check("sounds-json", json.contains("entity.player.attack.strong") && json.contains("oemerclient:custom/treffer"),
					json.length() > 60 ? json.substring(0, 60) : json);
			check("sounds-count", ctx.computeOnClient(mc -> Sounds.activeCount()) == 1, "");
			sp.getServer().runCommand("give @a totem_of_undying");
			ctx.waitTicks(10);
			ctx.takeScreenshot("30-totem");
			ctx.runOnClient(mc -> {
				OemerConfig.get().totemMode = 1;
				LooksPack.apply(mc);
			});
			ctx.waitFor(mc -> mc.gui.overlay() == null, 1200);
			ctx.waitTicks(10);
			ctx.takeScreenshot("30b-totem-skin");

			// ------------------------------------------ Menü im Spiel + Look-Modus
			ctx.runOnClient(mc -> {
				OemerConfig.get().lookMode = true;
				OemerConfig.get().lookImage = "test-look.png";
			});
			// Absturz-Test: Kit-Vorschau in der 3. Person mit eigenem Namen (text_see_through gibt es in Menüs nicht)
			ctx.runOnClient(mc -> {
				OemerConfig c = OemerConfig.get();
				c.customName = true;
				c.nameShowSelf = true;
				mc.options.setCameraType(net.minecraft.client.CameraType.THIRD_PERSON_BACK);
			});
			ctx.waitTicks(5);
			ctx.getInput().pressKey(InputConstants.KEY_RSHIFT);
			ctx.waitTicks(10);
			check("menu-key-ingame", ctx.computeOnClient(mc -> mc.gui.screen() instanceof OmerScreen), "");
			ctx.takeScreenshot("31-menu-ingame-look");
			click(ctx, "Skin");
			click(ctx, "Cosmetics");
			ctx.waitTicks(10);
			ctx.takeScreenshot("32-menu-ingame-cosmetics-vorschau");
			click(ctx, "Ordner");
			ctx.waitTicks(3);
			ctx.takeScreenshot("32c-menu-ingame-ordner");
			ctx.runOnClient(mc -> {
				mc.options.setCameraType(net.minecraft.client.CameraType.FIRST_PERSON);
				OemerConfig.get().customName = false;
			});
			ctx.runOnClient(mc -> {
				OemerConfig.get().lookMode = false;
				OemerConfig.get().designStyle = 1;
			});
			ctx.setScreen(() -> new OmerScreen(null));
			ctx.waitTicks(20);
			ctx.takeScreenshot("32b-galaxy-ingame");
			ctx.setScreen(() -> null);

			v8WorldCheck(ctx, sp, x, y, z);

			onlineWorldCheck(ctx);

			ctx.setScreen(() -> new PauseScreen(true));
			ctx.waitTicks(2);
			check("pause-button", ctx.computeOnClient(mc -> hasButton(mc, "Ömer Client")), "");
			ctx.takeScreenshot("33-pause");
			ctx.setScreen(() -> null);
		}

		// ---------------------------------------------- Startscreen mit Look
		ctx.runOnClient(mc -> {
			OemerConfig.get().lookMode = false;
			OemerConfig.get().lookTitle = true;
			OemerConfig.get().designStyle = 1;
		});
		ctx.waitForScreen(TitleScreen.class);
		ctx.waitTicks(30);
		ctx.takeScreenshot("34-startscreen-galaxy");
		click(ctx, "Ömer Client");
		ctx.waitTicks(15);
		ctx.takeScreenshot("35-galaxy-menu");
		click(ctx, "Skin");
		click(ctx, "Cape");
		ctx.takeScreenshot("36-galaxy-skins");
		ctx.setScreen(() -> new TitleScreen());
		ctx.runOnClient(mc -> {
			OemerConfig.get().lookMode = true;
			OemerConfig.get().lookImage = Looks.WEB + "3";
		});
		ctx.waitTicks(10);
		ctx.takeScreenshot("37-startscreen-look");
		// Minecraft-Pixel-Landschaften als Hintergrund
		for (int scene = 6; scene <= 10; scene++) {
			final String choice = Looks.PRESET + scene;
			ctx.runOnClient(mc -> {
				OemerConfig.get().lookMode = true;
				OemerConfig.get().lookImage = choice;
			});
			ctx.waitFor(mc -> Looks.selected() != null, 200);
			ctx.waitTicks(5);
			check("scene-" + scene, ctx.computeOnClient(mc -> Looks.selected() != null), "");
			ctx.takeScreenshot("37b-landschaft-" + scene);
		}

		System.out.println("[OEMER-TEST] fertig, Fehler: " + failures.size());
		if (!failures.isEmpty()) {
			throw new AssertionError("Ömer-Client-Test fehlgeschlagen: " + failures);
		}
	}

	// ================================================================ v8: Schematic-Platzierung + Clipper

	private void v8WorldCheck(ClientGameTestContext ctx, TestSingleplayerContext sp, int x, int y, int z) {
		try {
			v8Inner(ctx, sp, x, y, z);
		} catch (Throwable t) {
			t.printStackTrace();
			check("v8-exception", false, t.toString());
		}
	}

	private static String chunkBytes(byte[] b, int from, int len) {
		return new String(b, from, Math.min(len, Math.max(0, b.length - from)), java.nio.charset.StandardCharsets.ISO_8859_1);
	}

	private static boolean contains(byte[] b, String needle) {
		return new String(b, java.nio.charset.StandardCharsets.ISO_8859_1).contains(needle);
	}

	private void v8Inner(ClientGameTestContext ctx, TestSingleplayerContext sp, int x, int y, int z) throws Exception {
		ctx.runOnClient(mc -> {
			OemerConfig.get().freecam = false;
			OemerConfig.get().kitHud = false;
			OemerConfig.get().materialList = false;
		});
		sp.getServer().runCommand("fill " + (x - 10) + " " + y + " " + (z + 1) + " " + (x + 10) + " " + (y + 12) + " " + (z + 16) + " air");
		sp.getServer().runCommand("fill " + (x - 10) + " " + (y - 1) + " " + (z + 1) + " " + (x + 10) + " " + (y - 1) + " " + (z + 16) + " grass_block");
		sp.getServer().runCommand("tp @a " + (x + 0.5) + " " + y + " " + (z + 0.5) + " 0 25");
		ctx.waitTicks(60);

		// ------------------------------------------------ Ömer-Symbol
		check("badge-self", ctx.computeOnClient(mc -> OmerBadge.isOmer(mc.getUser().getProfileId())), "");
		check("badge-stranger", !ctx.computeOnClient(mc -> OmerBadge.isOmer(java.util.UUID.randomUUID())), "");
		String tabName = ctx.computeOnClient(mc -> {
			try {
				var info = mc.getConnection().getPlayerInfo(mc.player.getUUID());
				return mc.gui.hud.getTabList().getNameForDisplay(info).getString();
			} catch (Throwable t) {
				return "Fehler " + t;
			}
		});
		check("badge-tablist-prefix", tabName.startsWith(OmerBadge.GLYPH), tabName);
		ctx.runOnClient(mc -> OemerConfig.get().nameIcon = false);
		check("badge-off", !ctx.computeOnClient(mc -> OmerBadge.isOmer(mc.getUser().getProfileId())), "");
		ctx.runOnClient(mc -> OemerConfig.get().nameIcon = true);

		// ------------------------------------------------ Schematic laden
		ctx.runOnClient(mc -> {
			OemerConfig c = OemerConfig.get();
			c.placeFile = "haus.litematic";
			c.placeRot = 0;
			c.placeMirror = 0;
			c.placeLayerMode = 0;
			c.placeLayer = 0;
			c.placeShowWrong = true;
			c.placeShowCorrect = true;
			c.placeBox = true;
			c.placeX = x - 2;
			c.placeY = y;
			c.placeZ = z + 5;
			c.placeSet = true;
			c.placeOn = true;
			SchematicPlacer.reload();
		});
		boolean loaded = until(ctx, 200, () -> SchematicPlacer.grid() != null);
		SchematicGrid g = SchematicPlacer.grid();
		check("schem-loaded", loaded && g != null && g.sx > 0 && g.sy > 0 && g.sz > 0 && g.solid > 0,
				g == null ? SchematicPlacer.error() : g.name + " " + g.sx + "x" + g.sy + "x" + g.sz + " solid=" + g.solid);
		if (g == null) return;
		check("schem-active", SchematicPlacer.active(), "");

		boolean counted = until(ctx, 200, () -> SchematicPlacer.missing() > 0);
		check("schem-missing-counted", counted && SchematicPlacer.wrong() == 0 && SchematicPlacer.correct() == 0,
				SchematicPlacer.stats());
		ctx.waitTicks(10);
		ctx.takeScreenshot("50-schematic-hologramm");

		// erste zwei Blöcke der untersten Ebene finden
		int[][] first = new int[2][];
		int found = 0;
		for (int gz = 0; gz < g.sz && found < 2; gz++) {
			for (int gx = 0; gx < g.sx && found < 2; gx++) {
				if (g.at(gx, 0, gz) >= 0) first[found++] = new int[]{gx, gz};
			}
		}
		check("schem-has-blocks-layer0", found == 2, "found=" + found);
		if (found < 2) return;
		int[] a = first[0], b = first[1];
		String palA = g.palette[g.at(a[0], 0, a[1])];
		sp.getServer().runCommand("setblock " + (x - 2 + a[0]) + " " + y + " " + (z + 5 + a[1]) + " " + palA);
		sp.getServer().runCommand("setblock " + (x - 2 + b[0]) + " " + y + " " + (z + 5 + b[1]) + " minecraft:netherrack");
		boolean okCorrect = until(ctx, 300, () -> SchematicPlacer.correct() >= 1);
		boolean okWrong = until(ctx, 300, () -> SchematicPlacer.wrong() >= 1);
		check("schem-correct-detected", okCorrect, SchematicPlacer.stats() + " | " + palA);
		check("schem-wrong-detected", okWrong, SchematicPlacer.stats());
		ctx.waitTicks(10);
		ctx.takeScreenshot("51-schematic-richtig-falsch");

		// ------------------------------------------------ Drehen / Spiegeln
		int w0 = SchematicPlacer.finalW(), d0 = SchematicPlacer.finalD();
		ctx.runOnClient(mc -> SchematicPlacer.rotate());
		ctx.waitTicks(5);
		int rot = ctx.computeOnClient(mc -> OemerConfig.get().placeRot);
		check("schem-rotate", rot == 1 && SchematicPlacer.finalW() == d0 && SchematicPlacer.finalD() == w0, "rot=" + rot + " " + SchematicPlacer.finalW() + "x" + SchematicPlacer.finalD());
		ctx.runOnClient(mc -> {
			SchematicPlacer.rotate();
			SchematicPlacer.rotate();
			SchematicPlacer.rotate();
		});
		check("schem-rotate-full", ctx.computeOnClient(mc -> OemerConfig.get().placeRot) == 0, "");
		// 4x drehen = wieder wie vorher: der richtige Block muss wieder passen
		boolean again = until(ctx, 300, () -> SchematicPlacer.correct() >= 1 && SchematicPlacer.wrong() >= 1);
		check("schem-rotate-restores", again, SchematicPlacer.stats());

		// gedreht auf der Welt zeigen (Bild)
		ctx.runOnClient(mc -> {
			SchematicPlacer.rotate();
			OemerConfig.get().placeMirror = 1;
			SchematicPlacer.changed();
		});
		ctx.waitTicks(15);
		ctx.takeScreenshot("52-schematic-gedreht-gespiegelt");
		ctx.runOnClient(mc -> {
			OemerConfig.get().placeRot = 0;
			OemerConfig.get().placeMirror = 0;
			SchematicPlacer.changed();
		});

		// ------------------------------------------------ Ebenen
		int layers = SchematicPlacer.layers();
		check("schem-layers", layers == g.sy && layers > 1, "layers=" + layers);
		ctx.runOnClient(mc -> {
			OemerConfig.get().placeLayerMode = 1;
			OemerConfig.get().placeLayer = 0;
			OemerConfig.get().placeShowCorrect = false;
			SchematicPlacer.changed();
		});
		ctx.waitTicks(15);
		int shown0 = SchematicPlacer.shownCount();
		ctx.takeScreenshot("53-schematic-ebene-1");
		ctx.getInput().pressKey(InputConstants.KEY_PAGEUP);
		ctx.waitTicks(3);
		check("schem-layer-key-up", ctx.computeOnClient(mc -> OemerConfig.get().placeLayer) == 1, "");
		ctx.waitTicks(15);
		ctx.takeScreenshot("54-schematic-ebene-2");
		ctx.getInput().pressKey(InputConstants.KEY_PAGEDOWN);
		ctx.waitTicks(3);
		check("schem-layer-key-down", ctx.computeOnClient(mc -> OemerConfig.get().placeLayer) == 0, "");
		ctx.runOnClient(mc -> SchematicPlacer.layer(1000));
		check("schem-layer-clamp-top", ctx.computeOnClient(mc -> OemerConfig.get().placeLayer) == layers - 1, "");
		ctx.runOnClient(mc -> SchematicPlacer.layer(-1000));
		check("schem-layer-clamp-bottom", ctx.computeOnClient(mc -> OemerConfig.get().placeLayer) == 0, "");
		// nur eine Ebene → weniger Zellen als alle Ebenen
		ctx.runOnClient(mc -> {
			OemerConfig.get().placeLayerMode = 0;
			SchematicPlacer.changed();
		});
		ctx.waitTicks(20);
		int shownAll = SchematicPlacer.shownCount();
		check("schem-layer-filter", shown0 > 0 && shown0 < shownAll, shown0 + " < " + shownAll);

		// Verschieben
		ctx.runOnClient(mc -> SchematicPlacer.move(1, 0, 0));
		check("schem-move", ctx.computeOnClient(mc -> OemerConfig.get().placeX) == x - 1, "");
		ctx.runOnClient(mc -> SchematicPlacer.move(-1, 0, 0));
		check("schem-position-saved", ctx.computeOnClient(mc -> OemerConfig.get().placeX) == x - 2, "");

		// Taste "dort setzen" auf Block schauen
		ctx.runOnClient(mc -> {
			mc.player.setXRot(60);
		});
		ctx.waitTicks(5);
		ctx.runOnClient(mc -> OemerConfig.get().placeSet = false);
		ctx.runOnClient(mc -> {
			boolean ok = SchematicPlacer.setLooking(mc);
			System.out.println("[OEMER-INFO] setLooking=" + ok + " pos=" + OemerConfig.get().placeX + "," + OemerConfig.get().placeY + "," + OemerConfig.get().placeZ);
		});
		check("schem-set-looking", ctx.computeOnClient(mc -> OemerConfig.get().placeSet), "");
		ctx.runOnClient(mc -> {
			mc.player.setXRot(25);
			OemerConfig.get().placeX = x - 2;
			OemerConfig.get().placeY = y;
			OemerConfig.get().placeZ = z + 5;
			OemerConfig.get().placeSet = true;
			OemerConfig.get().placeOn = false;
		});
		sp.getServer().runCommand("fill " + (x - 10) + " " + y + " " + (z + 1) + " " + (x + 10) + " " + (y + 12) + " " + (z + 16) + " air");

		// ------------------------------------------------ Riesiges Bild (256 x 256), unbegrenzte Reichweite
		Path big = MaterialList.folder().resolve("zz_bild256.schem");
		writeBigPicture(big, 256, 256);
		ctx.runOnClient(mc -> {
			OemerConfig c = OemerConfig.get();
			c.placeFile = "zz_bild256.schem";
			c.placeRange = OemerConfig.PLACE_RANGES.length - 1;
			c.placeRot = 0;
			c.placeMirror = 0;
			c.placeLayerMode = 0;
			c.placeShowWrong = false;
			c.placeShowCorrect = false;
			c.placeBox = false;
			c.placeX = x - 128;
			c.placeY = y - 2;
			c.placeZ = z + 6;
			c.placeSet = true;
			c.placeOn = true;
			mc.player.setYRot(0);
			mc.player.setXRot(-8);
			SchematicPlacer.reload();
		});
		boolean bigLoaded = until(ctx, 600, () -> SchematicPlacer.grid() != null);
		SchematicGrid bg = SchematicPlacer.grid();
		check("schem-big-loaded", bigLoaded && bg != null && bg.sx == 256 && bg.sy == 256,
				bg == null ? SchematicPlacer.error() : bg.sx + "x" + bg.sy + "x" + bg.sz);
		check("schem-range-unlimited", OemerConfig.PLACE_RANGES[OemerConfig.PLACE_RANGES.length - 1] > 10000
				&& OemerConfig.PLACE_RANGE_NAMES[OemerConfig.PLACE_RANGE_NAMES.length - 1].equals("Unbegrenzt"), "");
		boolean bigShown = until(ctx, 900, () -> SchematicPlacer.shownCount() > 20000);
		check("schem-big-shown", bigShown, "angezeigt=" + SchematicPlacer.shownCount() + " " + SchematicPlacer.stats());
		ctx.waitTicks(20);
		ctx.takeScreenshot("57-bild-256-nah");
		shotFreecam(ctx, 0, 60, -90, 0, 10, "58-bild-256-weit");
		ctx.runOnClient(mc -> {
			OemerConfig.get().freecam = false;
			OemerConfig.get().placeOn = false;
			OemerConfig.get().placeFile = "haus.litematic";
			OemerConfig.get().placeBox = true;
			OemerConfig.get().placeShowWrong = true;
			SchematicPlacer.reload();
		});
		ctx.waitTicks(3);

		// ------------------------------------------------ Musik-Lautstaerke per Taste + Armor HUD
		ctx.runOnClient(mc -> {
			OemerConfig.get().musicService = 0;
			OemerConfig.get().ytVolume = 50;
		});
		ctx.getInput().pressKey(InputConstants.KEY_UP);
		ctx.waitTicks(4);
		int volUp = ctx.computeOnClient(mc -> OemerConfig.get().ytVolume);
		ctx.getInput().pressKey(InputConstants.KEY_DOWN);
		ctx.waitTicks(4);
		ctx.getInput().pressKey(InputConstants.KEY_DOWN);
		ctx.waitTicks(4);
		int volDown = ctx.computeOnClient(mc -> OemerConfig.get().ytVolume);
		check("music-volume-key-up", volUp == 55, "" + volUp);
		check("music-volume-key-down", volDown == 45, "" + volDown);

		sp.getServer().runCommand("item replace entity @a armor.head with minecraft:diamond_helmet[damage=120]");
		sp.getServer().runCommand("item replace entity @a armor.chest with minecraft:iron_chestplate[damage=100]");
		sp.getServer().runCommand("item replace entity @a armor.feet with minecraft:netherite_boots");
		ctx.runOnClient(mc -> {
			OemerConfig c = OemerConfig.get();
			c.armorHud = true;
			c.armorHudPos = 0;
			c.armorHudValue = 0;
			c.armorHudHands = false;
		});
		ctx.waitTicks(10);
		int armorCount = ctx.computeOnClient(mc -> (int) Hud.armorStacks(mc.player, false).stream().filter(st -> !st.isEmpty()).count());
		check("armor-hud-stacks", armorCount == 3, "" + armorCount);
		ctx.takeScreenshot("59-armor-hud");
		ctx.runOnClient(mc -> {
			OemerConfig c = OemerConfig.get();
			c.armorHudValue = 1;
			c.armorHudPos = 1;
		});
		ctx.waitTicks(5);
		ctx.takeScreenshot("60-armor-hud-zahl");
		ctx.runOnClient(mc -> OemerConfig.get().armorHud = false);

		// ------------------------------------------------ 8.2: goldene Hunger-Keulen
		sp.getServer().runCommand("item replace entity @a weapon.mainhand with cooked_beef 5");
		ctx.runOnClient(mc -> OemerConfig.get().appleSkin = true);
		ctx.waitTicks(3);
		ctx.runOnClient(mc -> {
			mc.player.getFoodData().setFoodLevel(13);
			mc.player.getFoodData().setSaturation(7f);
		});
		ctx.waitTicks(2);
		check("hunger-gold-ready", until(ctx, 60, ModHud::goldReady), "");
		ctx.takeScreenshot("61-hunger-gold");
		ctx.runOnClient(mc -> OemerConfig.get().appleSkin = false);

		// ------------------------------------------------ 8.2: Armor-HUD: Beides + Schwert, Axt, Schild
		sp.getServer().runCommand("item replace entity @a hotbar.0 with netherite_sword[damage=300]");
		sp.getServer().runCommand("item replace entity @a hotbar.1 with iron_axe[damage=50]");
		sp.getServer().runCommand("item replace entity @a weapon.offhand with shield[damage=100]");
		ctx.runOnClient(mc -> {
			OemerConfig c = OemerConfig.get();
			c.armorHud = true;
			c.armorHudPos = 0;
			c.armorHudValue = 3;
			c.armorHudHands = false;
			c.armorHudGear = true;
		});
		ctx.waitTicks(10);
		int gearCount = ctx.computeOnClient(mc -> (int) Hud.armorStacks(mc.player, false, true).stream().filter(st -> !st.isEmpty()).count());
		check("armor-hud-gear", gearCount == 6, "" + gearCount);
		check("armor-hud-text-both", Hud.armorText(3, 40, 100, 0.4f).equals("40 % · 40/100") && Hud.armorText(0, 40, 100, 0.4f).equals("40 %")
				&& Hud.armorText(1, 40, 100, 0.4f).equals("40/100"), Hud.armorText(3, 40, 100, 0.4f));
		ctx.takeScreenshot("62-armor-hud-beides-waffen");
		ctx.runOnClient(mc -> {
			OemerConfig.get().armorHud = false;
			OemerConfig.get().armorHudGear = false;
		});

		// ------------------------------------------------ 9.0: Turbo-Grafik, FPS Boost, FPS-Anzeige, neues Musik-HUD
		ctx.runOnClient(mc -> GraphicsPresets.apply(GraphicsPresets.TURBO));
		check("turbo-preset", ctx.computeOnClient(mc -> mc.options.renderDistance().get() == 4 && OemerConfig.get().fpsBoost
				&& !mc.options.enableVsync().get() && OemerConfig.get().graphicsLevel == GraphicsPresets.TURBO), "");
		boolean[] cull = ctx.computeOnClient(mc -> {
			double px = mc.player.getX(), py = mc.player.getY(), pz = mc.player.getZ();
			var far = new net.minecraft.world.entity.item.ItemEntity(mc.level, px + 40, py, pz, new ItemStack(Items.DIAMOND));
			var near = new net.minecraft.world.entity.item.ItemEntity(mc.level, px + 3, py, pz, new ItemStack(Items.DIAMOND));
			var farChest = new net.minecraft.world.level.block.entity.ChestBlockEntity(BlockPos.containing(px + 100, py, pz),
					net.minecraft.world.level.block.Blocks.CHEST.defaultBlockState());
			var cam = new net.minecraft.world.phys.Vec3(px, py, pz);
			return new boolean[]{
					com.oemer.client.feature.FpsBoost.cullEntity(far, px, py, pz),
					!com.oemer.client.feature.FpsBoost.cullEntity(near, px, py, pz),
					!com.oemer.client.feature.FpsBoost.cullEntity(mc.player, px + 500, py, pz),
					com.oemer.client.feature.FpsBoost.cullBlockEntity(farChest, cam)};
		});
		check("fpsboost-cull-far-item", cull[0], "");
		check("fpsboost-keep-near-item", cull[1], "");
		check("fpsboost-keep-players", cull[2], "");
		check("fpsboost-cull-far-chest", cull[3], "");
		ctx.runOnClient(mc -> {
			OemerConfig c = OemerConfig.get();
			c.fpsCounter = true;
			c.fpsCounterCorner = 0;
			c.musicService = 0;
			c.spotifyHud = true;
			c.spotifyHudCorner = 3;
			YouTubeMusic.play(new YouTubeMusic.Track("jNQXAC9IVRw", "Me at the zoo – der allererste YouTube-Clip mit extra langem Titel", "jawed"));
		});
		ctx.waitTicks(2);
		ctx.takeScreenshot("63a-musik-hud-gleitet-rein");
		ctx.waitTicks(40);
		check("music-hud-now", ctx.computeOnClient(mc -> com.oemer.client.feature.Music.now() != null), "");
		ctx.takeScreenshot("63-turbo-fps-anzeige-musik-hud");
		OmerScreen.sectionForTest("MUSIK", null);
		ctx.setScreen(() -> new OmerScreen(null));
		ctx.waitTicks(20);
		ctx.takeScreenshot("63b-musik-karte-spielt");
		ctx.setScreen(() -> null);
		ctx.runOnClient(mc -> {
			OemerConfig c = OemerConfig.get();
			c.fpsCounter = false;
			c.spotifyHud = false;
			c.fpsBoost = false;
			YouTubeMusic.clearQueue();
			GraphicsPresets.apply(3);
		});
		ctx.waitTicks(5);

		// ------------------------------------------------ 10.0: Mob-Ausblender, Ultra FPS, HUD-Editor, AFK, Armor-Sounds, Dark Textures
		boolean[] mobs = ctx.computeOnClient(mc -> {
			OemerConfig c = OemerConfig.get();
			c.mobHider = true;
			c.hiddenMobs.clear();
			c.hiddenMobs.add("minecraft:item");
			com.oemer.client.feature.MobHider.changed();
			var item = new net.minecraft.world.entity.item.ItemEntity(mc.level, mc.player.getX() + 2, mc.player.getY(), mc.player.getZ(), new ItemStack(Items.DIAMOND));
			var orb = new net.minecraft.world.entity.ExperienceOrb(mc.level, mc.player.getX() + 2, mc.player.getY(), mc.player.getZ(), 3);
			boolean zombieMonster = com.oemer.client.feature.MobHider.kinds().stream().anyMatch(k -> k.id().equals("minecraft:zombie") && k.monster());
			boolean pigAnimal = com.oemer.client.feature.MobHider.kinds().stream().anyMatch(k -> k.id().equals("minecraft:pig") && !k.monster());
			boolean r0 = com.oemer.client.feature.MobHider.hide(item);
			boolean r1 = !com.oemer.client.feature.MobHider.hide(orb);
			boolean r2 = !com.oemer.client.feature.MobHider.hide(mc.player);
			c.mobHider = false;
			c.hiddenMobs.clear();
			return new boolean[]{r0, r1, r2, zombieMonster && pigAnimal};
		});
		check("mobhider-hides-chosen", mobs[0], "");
		check("mobhider-keeps-others", mobs[1], "");
		check("mobhider-keeps-players", mobs[2], "");
		check("mobhider-list", mobs[3], "");
		OmerScreen.sectionForTest("MODS", "mobhider");
		ctx.setScreen(() -> new OmerScreen(null));
		ctx.waitTicks(10);
		ctx.takeScreenshot("64a-mod-mob-ausblender");
		OmerScreen.sectionForTest("MODS", "lowfire");
		ctx.setScreen(() -> new OmerScreen(null));
		ctx.waitTicks(10);
		ctx.takeScreenshot("64b-mod-low-fire-stufen");
		OmerScreen.sectionForTest("MODS", "fpsboost");
		ctx.setScreen(() -> new OmerScreen(null));
		ctx.waitTicks(10);
		ctx.takeScreenshot("64c-mod-fpsboost-kategorien");
		ctx.setScreen(() -> null);

		// Ultra FPS: an = alles minimal, aus = genau wie vorher
		int rdBefore = ctx.computeOnClient(mc -> mc.options.renderDistance().get());
		ctx.runOnClient(mc -> com.oemer.client.feature.UltraFps.set(true));
		ctx.waitTicks(5);
		check("ultrafps-on", ctx.computeOnClient(mc -> mc.options.renderDistance().get() == 2 && OemerConfig.get().ultraFps
				&& !mc.options.entityShadows().get() && com.oemer.client.feature.FpsBoost.lite()), "");
		ctx.runOnClient(mc -> com.oemer.client.feature.UltraFps.set(false));
		ctx.waitTicks(5);
		int rdAfter = ctx.computeOnClient(mc -> mc.options.renderDistance().get());
		check("ultrafps-off-restores", rdAfter == rdBefore && !ctx.computeOnClient(mc -> OemerConfig.get().ultraFps), rdBefore + " -> " + rdAfter);

		// HUD-Editor: FPS-Anzeige verschieben + größer machen
		ctx.runOnClient(mc -> {
			OemerConfig c = OemerConfig.get();
			c.fpsCounter = true;
			c.fpsCounterCorner = 0;
			c.kitHud = true;
			c.infoHudType = 0;
			c.armorHud = true;
			com.oemer.client.feature.HudLayout.resetAll();
		});
		ctx.setScreen(() -> new com.oemer.client.gui.HudEditorScreen(null));
		ctx.waitTicks(10);
		float[] hudBefore = ctx.computeOnClient(mc -> com.oemer.client.feature.HudLayout.screenBox("fps", mc.getWindow().getGuiScaledWidth(), mc.getWindow().getGuiScaledHeight()));
		ctx.runOnClient(mc -> {
			int sw = mc.getWindow().getGuiScaledWidth(), sh = mc.getWindow().getGuiScaledHeight();
			com.oemer.client.feature.HudLayout.move("fps", 120, 60, sw, sh);
			com.oemer.client.feature.HudLayout.resize("fps", 1.5f);
			com.oemer.client.feature.HudLayout.move("info", 0, 80, sw, sh);
		});
		ctx.waitTicks(5);
		float[] hudAfter = ctx.computeOnClient(mc -> com.oemer.client.feature.HudLayout.screenBox("fps", mc.getWindow().getGuiScaledWidth(), mc.getWindow().getGuiScaledHeight()));
		check("hud-editor-move-resize", hudBefore != null && hudAfter != null && Math.abs(hudAfter[0] - hudBefore[0] - 120) < 2
				&& Math.abs(hudAfter[1] - hudBefore[1] - 60) < 2 && Math.abs(hudAfter[2] - hudBefore[2] * 1.5f) < 2,
				hudBefore == null || hudAfter == null ? "null" : hudBefore[0] + "," + hudBefore[1] + " -> " + hudAfter[0] + "," + hudAfter[1] + " w " + hudAfter[2]);
		ctx.takeScreenshot("65-hud-editor");
		ctx.setScreen(() -> null);
		ctx.waitTicks(5);
		ctx.takeScreenshot("65b-hud-verschoben");

		// AFK: alle 5 s springen
		ctx.runOnClient(mc -> {
			OemerConfig c = OemerConfig.get();
			c.afkInterval = 0;
			c.afkAction = 0;
			com.oemer.client.feature.AntiAfk.presses = 0;
			com.oemer.client.feature.AntiAfk.toggle();
		});
		ctx.waitTicks(110);
		check("afk-presses-key", ctx.computeOnClient(mc -> com.oemer.client.feature.AntiAfk.presses) >= 1, "");
		ctx.takeScreenshot("66-afk-anzeige");
		ctx.runOnClient(mc -> com.oemer.client.feature.AntiAfk.toggle());
		check("afk-off", !ctx.computeOnClient(mc -> OemerConfig.get().afkOn), "");

		// Armor HUD: Warnung bei wenig Haltbarkeit, Kaputt-Meldung wenn der Helm bricht
		sp.getServer().runCommand("item replace entity @a armor.head with minecraft:diamond_helmet[damage=100]");
		ctx.waitTicks(5);
		sp.getServer().runCommand("item replace entity @a armor.head with minecraft:diamond_helmet[damage=320]");
		ctx.waitTicks(5);
		check("armor-warn", ctx.computeOnClient(mc -> com.oemer.client.feature.ArmorAlerts.warned()) > 0, "");
		sp.getServer().runCommand("item replace entity @a armor.head with minecraft:diamond_helmet[damage=362]");
		ctx.waitTicks(5);
		sp.getServer().runCommand("item replace entity @a armor.head with air");
		ctx.waitTicks(4);
		check("armor-broke", ctx.computeOnClient(mc -> com.oemer.client.feature.ArmorAlerts.broken()) > 0, "");
		ctx.takeScreenshot("67-armor-kaputt");
		ctx.runOnClient(mc -> {
			OemerConfig c = OemerConfig.get();
			c.armorHud = false;
			c.kitHud = false;
			c.fpsCounter = false;
			com.oemer.client.feature.HudLayout.resetAll();
		});

		// Dark Textures: helle Blöcke bei Tag vor die Kamera
		sp.getServer().runCommand("time set noon");
		String[] bright = {"snow_block", "quartz_block", "white_wool", "glowstone", "sea_lantern", "white_concrete", "gold_block"};
		for (int i = 0; i < bright.length; i++) {
			sp.getServer().runCommand("fill " + (x - 3 + i) + " " + y + " " + (z + 5) + " " + (x - 3 + i) + " " + (y + 2) + " " + (z + 5) + " " + bright[i]);
		}
		ctx.runOnClient(mc -> {
			mc.player.setYRot(0f);
			mc.player.setXRot(10f);
		});
		ctx.waitTicks(20);
		ctx.takeScreenshot("68a-texturen-normal");
		ctx.runOnClient(mc -> {
			OemerConfig.get().darkTextures = true;
			OemerConfig.get().darkTexLevel = 1;
			LooksPack.apply(mc);
		});
		ctx.waitFor(mc -> mc.gui.overlay() == null, 2400);
		ctx.waitTicks(20);
		check("dark-textures-written", ctx.computeOnClient(mc -> {
			try {
				var img = javax.imageio.ImageIO.read(mc.getResourcePackDirectory().resolve(LooksPack.FOLDER)
						.resolve("assets/minecraft/textures/block/snow.png").toFile());
				int max = 0;
				for (int yy = 0; yy < img.getHeight(); yy++) for (int xx = 0; xx < img.getWidth(); xx++) max = Math.max(max, img.getRGB(xx, yy) & 0xFF);
				return max < 240;
			} catch (Exception e) {
				return false;
			}
		}), "");
		check("dark-textures-keep-animation", ctx.computeOnClient(mc -> Files.isRegularFile(mc.getResourcePackDirectory().resolve(LooksPack.FOLDER)
				.resolve("assets/minecraft/textures/block/sea_lantern.png.mcmeta"))), "");
		ctx.takeScreenshot("68-dark-textures");
		ctx.runOnClient(mc -> {
			OemerConfig.get().darkTextures = false;
			LooksPack.apply(mc);
		});
		ctx.waitFor(mc -> mc.gui.overlay() == null, 2400);
		ctx.waitTicks(10);
		sp.getServer().runCommand("fill " + (x - 3) + " " + y + " " + (z + 5) + " " + (x + 3) + " " + (y + 2) + " " + (z + 5) + " air");
		sp.getServer().runCommand("time set midnight");

		// Menü-Seite
		OmerScreen.sectionForTest("MODS", "schematic");
		ctx.runOnClient(mc -> OemerConfig.get().placeOn = true);
		ctx.setScreen(() -> new OmerScreen(null));
		ctx.waitTicks(10);
		check("schem-menu", ctx.computeOnClient(mc -> mc.gui.screen() instanceof OmerScreen), "");
		ctx.takeScreenshot("55-menue-schematic");
		ctx.setScreen(() -> null);
		ctx.runOnClient(mc -> OemerConfig.get().placeOn = false);

		// ------------------------------------------------ Clipper
		Path clipDir = Files.createTempDirectory("oemer-clips-test");
		ctx.runOnClient(mc -> {
			OemerConfig c = OemerConfig.get();
			c.clipperOn = true;
			c.clipFps = 2;       // 20 Bilder/s
			c.clipQuality = 1;   // 854 breit
			c.clipLen = 0;       // 30 s
			c.clipFormat = 1;    // AVI zuerst
			c.clipFolder = clipDir.toString();
			Clipper.clear();
			mc.player.setXRot(10);
		});
		sp.getServer().runCommand("summon minecraft:armor_stand " + (x + 1.5) + " " + y + " " + (z + 4) + " {NoGravity:1b}");
		ctx.waitTicks(140); // ca. 7 Sekunden aufnehmen
		int frames = Clipper.bufferedFrames();
		check("clipper-frames", frames >= 40, frames + " Bilder, " + Clipper.bufferedSeconds() + " s, " + (Clipper.bufferedBytes() / 1024) + " KB");
		BufferedImage fr = Clipper.frameImage(-1);
		boolean varied = false;
		if (fr != null) {
			int c0 = fr.getRGB(2, 2);
			for (int i = 0; i < 200 && !varied; i++) varied = Math.abs(((fr.getRGB(fr.getWidth() / 5 + i * 2, fr.getHeight() / 3) >> 8) & 0xFF) - ((c0 >> 8) & 0xFF)) > 12;
		}
		check("clipper-frame-content", fr != null && fr.getWidth() == 854 && varied, fr == null ? "kein Bild" : fr.getWidth() + "x" + fr.getHeight());
		if (fr != null) {
			Path shots = net.fabricmc.loader.api.FabricLoader.getInstance().getGameDir().resolve("screenshots");
			Files.createDirectories(shots);
			ImageIO.write(fr, "png", shots.resolve("56-clipper-vorschau-bild.png").toFile());
		}

		// AVI
		Path avi = Clipper.saveNow(5);
		byte[] ab = Files.readAllBytes(avi);
		boolean aviOk = ab.length > 20000 && chunkBytes(ab, 0, 4).equals("RIFF") && chunkBytes(ab, 8, 4).equals("AVI ")
				&& contains(ab, "MJPG") && contains(ab, "idx1") && avi.getParent().equals(clipDir) && avi.toString().endsWith(".avi");
		check("clipper-avi", aviOk, avi.getFileName() + " " + ab.length / 1024 + " KB");
		int ci = new String(ab, java.nio.charset.StandardCharsets.ISO_8859_1).indexOf("00dc");
		boolean jpgOk = false;
		if (ci > 0) {
			int len = (ab[ci + 4] & 0xFF) | ((ab[ci + 5] & 0xFF) << 8) | ((ab[ci + 6] & 0xFF) << 16) | ((ab[ci + 7] & 0xFF) << 24);
			BufferedImage dec = ImageIO.read(new java.io.ByteArrayInputStream(ab, ci + 8, len));
			jpgOk = dec != null && dec.getWidth() == 854;
		}
		check("clipper-avi-frame-decodes", jpgOk, "");
		check("clipper-ffprobe-avi", ffprobeOk(avi, 3.5, 6.5), "");

		// MP4
		ctx.runOnClient(mc -> OemerConfig.get().clipFormat = 0);
		long t0 = System.currentTimeMillis();
		Path mp4 = Clipper.saveNow(5);
		long took = System.currentTimeMillis() - t0;
		byte[] mb = Files.readAllBytes(mp4);
		boolean mp4Ok = mb.length > 5000 && chunkBytes(mb, 4, 4).equals("ftyp") && contains(mb, "moov") && mp4.toString().endsWith(".mp4");
		check("clipper-mp4", mp4Ok, mp4.getFileName() + " " + mb.length / 1024 + " KB, " + took / 1000 + " s");
		check("clipper-ffprobe-mp4", ffprobeOk(mp4, 3.5, 6.5), "");

		// Taste F9
		long before = Files.list(clipDir).count();
		ctx.runOnClient(mc -> OemerConfig.get().clipFormat = 1);
		ctx.getInput().pressKey(InputConstants.KEY_F9);
		boolean viaKey = until(ctx, 400, () -> Files.list(clipDir).count() > before && !Clipper.saving());
		check("clipper-key-f9", viaKey, Clipper.status());
		ctx.runOnClient(mc -> {
			OemerConfig.get().clipperOn = false;
			Clipper.clear();
		});
		check("clipper-off-clears", Clipper.bufferedFrames() == 0, "");

		OmerScreen.sectionForTest("MODS", "clipper");
		ctx.runOnClient(mc -> OemerConfig.get().clipperOn = true);
		ctx.setScreen(() -> new OmerScreen(null));
		ctx.waitTicks(10);
		ctx.takeScreenshot("57-menue-clipper");
		ctx.setScreen(() -> null);
		ctx.runOnClient(mc -> OemerConfig.get().clipperOn = false);
	}

	/** Falls ffprobe auf dem Rechner ist: Länge prüfen (sonst gilt die Prüfung als bestanden). */
	private static boolean ffprobeOk(Path file, double min, double max) {
		try {
			Process p = new ProcessBuilder("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file.toString())
					.redirectErrorStream(true).start();
			String out = new String(p.getInputStream().readAllBytes()).trim();
			p.waitFor();
			double d = Double.parseDouble(out);
			System.out.println("[OEMER-INFO] ffprobe " + file.getFileName() + " Dauer " + d);
			return d >= min && d <= max;
		} catch (java.io.IOException e) {
			System.out.println("[OEMER-INFO] ffprobe nicht vorhanden");
			return true;
		} catch (Exception e) {
			System.out.println("[OEMER-INFO] ffprobe Fehler " + e);
			return false;
		}
	}
}
