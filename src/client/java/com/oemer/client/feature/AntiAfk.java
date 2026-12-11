package com.oemer.client.feature;

import com.oemer.client.OemerConfig;
import com.oemer.client.gui.Draw;
import com.oemer.client.gui.Theme;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphicsExtractor;
import net.minecraft.world.InteractionHand;

/**
 * AFK-Mod: drückt in deinem Takt automatisch eine Taste (springen, umschauen, schleichen oder Arm schwingen),
 * damit du nicht wegen AFK gekickt wirst. Auf eigene Gefahr – manche Server verbieten das.
 */
public final class AntiAfk {
	private AntiAfk() {
	}

	private static int ticks;
	private static int release;
	private static float turned;
	private static boolean strafeLeft;
	/** Wie oft AFK schon gedrückt hat (für Tests). */
	public static int presses;

	public static void toggle() {
		OemerConfig c = OemerConfig.get();
		c.afkOn = !c.afkOn;
		ticks = 0;
		stop(Minecraft.getInstance());
		Minecraft mc = Minecraft.getInstance();
		if (mc.player != null) {
			mc.player.sendOverlayMessage(net.minecraft.network.chat.Component.literal(c.afkOn
					? "§fAFK §aan §7(" + OemerConfig.AFK_ACTIONS[c.afkAction] + ", " + OemerConfig.AFK_INTERVAL_NAMES[c.afkInterval].toLowerCase() + ")"
					: "§fAFK §caus"));
		}
	}

	public static void tick(Minecraft mc) {
		OemerConfig c = OemerConfig.get();
		if (!c.afkOn || mc.player == null) {
			if (release > 0) stop(mc);
			ticks = 0;
			return;
		}
		if (release > 0 && --release == 0) stop(mc);
		int every = OemerConfig.AFK_INTERVALS[Math.floorMod(c.afkInterval, OemerConfig.AFK_INTERVALS.length)] * 20;
		if (++ticks < every) return;
		ticks = 0;
		presses++;
		switch (c.afkAction) {
			case 1 -> { // kurz nach rechts schauen, beim nächsten Mal zurück
				float d = turned == 0 ? 25f : -turned;
				mc.player.setYRot(mc.player.getYRot() + d);
				turned = turned == 0 ? 25f : 0f;
			}
			case 2 -> {
				mc.options.keyShift.setDown(true);
				release = 6;
			}
			case 3 -> { // kurz zur Seite laufen, abwechselnd links/rechts
				strafeLeft = !strafeLeft;
				(strafeLeft ? mc.options.keyLeft : mc.options.keyRight).setDown(true);
				release = 4;
			}
			default -> {
				mc.options.keyJump.setDown(true);
				release = 3;
			}
		}
	}

	private static void stop(Minecraft mc) {
		release = 0;
		mc.options.keyJump.setDown(false);
		mc.options.keyShift.setDown(false);
		mc.options.keyLeft.setDown(false);
		mc.options.keyRight.setDown(false);
	}

	/** Sekunden bis zum nächsten Tastendruck. */
	public static int secondsLeft() {
		OemerConfig c = OemerConfig.get();
		int every = OemerConfig.AFK_INTERVALS[Math.floorMod(c.afkInterval, OemerConfig.AFK_INTERVALS.length)] * 20;
		return (int) Math.ceil((every - ticks) / 20.0);
	}

	/** Kleine Anzeige oben in der Mitte, damit du nie vergisst, dass AFK an ist. */
	public static void render(GuiGraphicsExtractor g) {
		OemerConfig c = OemerConfig.get();
		if (!c.afkOn && !HudLayout.editing) return;
		String text = "AFK · " + OemerConfig.AFK_ACTIONS[c.afkAction] + " in " + secondsLeft() + " s";
		int w = Draw.width(text) + 18, h = 14;
		int x = g.guiWidth() / 2 - w / 2, y = 4;
		HudLayout.begin(g, "afk");
		HudLayout.report(x, y, w, h);
		float pulse = 0.5f + 0.5f * (float) Math.sin(System.nanoTime() / 3e8);
		Draw.round(g, x, y, w, h, 7, 0xB00B0B0F);
		Draw.roundBorder(g, x, y, w, h, 7, Draw.alpha(0xFFFFD166, Math.round(0x50 + 0x60 * pulse)));
		Draw.round(g, x + 5, y + 5, 4, 4, 2, Draw.alpha(0xFFFFD166, Math.round(0x90 + 0x6F * pulse)));
		Draw.text(g, text, x + 12, y + 3, Theme.TEXT);
		HudLayout.end(g);
	}
}
