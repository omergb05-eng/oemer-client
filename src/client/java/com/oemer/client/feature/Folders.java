package com.oemer.client.feature;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.oemer.client.OemerClient;
import com.oemer.client.OemerConfig;
import net.fabricmc.loader.api.FabricLoader;
import net.minecraft.client.KeyMapping;
import net.minecraft.client.Minecraft;
import net.minecraft.client.OptionInstance;
import net.minecraft.client.Options;
import net.minecraft.network.chat.Component;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Ordner = komplette Einstellungs-Sätze. Jeder Ordner hat seine eigenen Minecraft-Einstellungen
 * (Tasten, FOV, Grafik, Maus …) und seine eigenen Ömer-Einstellungen (welche Mods an sind, HUD, Design …).
 * Ein neuer Ordner startet wie ein frisches Minecraft – oder mit deinen jetzigen Einstellungen.
 */
public final class Folders {
	private Folders() {
	}

	public static class Entry {
		public String name = "";
		public String dir = "";
	}

	private static class Index {
		int active = 0;
		List<Entry> list = new ArrayList<>();
	}

	private static final Gson GSON = new GsonBuilder().setPrettyPrinting().create();
	private static Index index;

	/** Diese Minecraft-Zeilen gelten immer für alle Ordner (Fenster, Sprache, Ressourcenpakete, Ömer-Tasten …). */
	private static final Set<String> KEEP = Set.of("version", "resourcePacks", "incompatibleResourcePacks", "lang",
			"fullscreen", "fullscreenResolution", "overrideWidth", "overrideHeight", "lastServer", "tutorialStep",
			"joinedFirstServer", "skipMultiplayerWarning", "onboardAccessibility", "soundDevice", "syncChunkWrites",
			"useNativeTransport", "hideServerAddress", "glDebugVerbosity", "telemetryOptInExtra", "preferredGraphicsBackend");

	/** Ömer-Einstellungen, die in allen Ordnern gleich bleiben: Musik-Bibliothek, Schlüssel, Chat, markierte Kisten. */
	public static final Set<String> GLOBAL = Set.of("ytLibrary", "ytPlaylists", "ytApiKey", "spotifyClientId", "chatRead",
			"markedChests", "sharedKeys", "musicService", "ytVolume", "ytShuffle", "ytRepeat", "ytMode",
			"graphicsV9", "placeRangeV81", "lowFireV10", "folderV10", "kit", "kitAutoSave");

	/** Werden beim „wie neu“-Zurücksetzen nicht angefasst (Fenster/Grafik-Schnittstelle). */
	private static final Set<String> NO_RESET = Set.of("fullscreen", "exclusiveFullscreen", "macFullscreenMenuVisibility",
			"preferredGraphicsBackend");

	public static Path root() {
		return FabricLoader.getInstance().getConfigDir().resolve("oemerclient").resolve("ordner");
	}

	private static Path indexFile() {
		return root().resolve("ordner.json");
	}

	private static Path dir(Entry e) {
		return root().resolve(e.dir);
	}

	// ------------------------------------------------------------ Liste

	public static synchronized void ensure() {
		if (index != null) return;
		try {
			if (Files.isRegularFile(indexFile())) {
				index = GSON.fromJson(Files.readString(indexFile(), StandardCharsets.UTF_8), Index.class);
			}
		} catch (Exception e) {
			OemerClient.LOGGER.warn("Ordner-Liste kaputt, fange neu an", e);
			index = null;
		}
		if (index == null || index.list == null || index.list.isEmpty()) migrate();
		index.list.removeIf(e -> e == null || e.dir == null || e.dir.isBlank());
		for (Entry e : index.list) if (e.name == null || e.name.isBlank()) e.name = "Ordner";
		if (index.list.isEmpty()) migrate();
		index.active = Math.floorMod(index.active, index.list.size());
	}

	/** Erster Start: deine jetzigen Einstellungen werden „Ordner 1“, gespeicherte Kits werden eigene Ordner. */
	private static void migrate() {
		index = new Index();
		Entry first = new Entry();
		first.name = "Ordner 1";
		first.dir = "1";
		index.list.add(first);
		saveCurrentTo(dir(first));
		Path kits = FabricLoader.getInstance().getConfigDir().resolve("oemerclient").resolve("kits");
		for (int i = 0; i < OemerConfig.KITS.length; i++) {
			String file = i + "_" + OemerConfig.KITS[i].toLowerCase().replaceAll("[^a-z0-9]+", "_") + ".txt";
			Path old = kits.resolve(file);
			if (!Files.isRegularFile(old)) continue;
			try {
				Entry e = new Entry();
				e.name = OemerConfig.KITS[i];
				e.dir = newDirName();
				index.list.add(e);
				Files.createDirectories(dir(e));
				Files.copy(old, dir(e).resolve("options.txt"), StandardCopyOption.REPLACE_EXISTING);
				int keep = OemerConfig.get().infoHudType;
				OemerConfig.get().infoHudType = i; // das Info-HUD zählt die Items von diesem Kit
				OemerConfig.save();
				Files.copy(OemerConfig.file(), dir(e).resolve("oemer.json"), StandardCopyOption.REPLACE_EXISTING);
				OemerConfig.get().infoHudType = keep;
				OemerConfig.save();
			} catch (Exception ex) {
				OemerClient.LOGGER.warn("Kit {} konnte nicht übernommen werden", OemerConfig.KITS[i], ex);
			}
		}
		index.active = 0;
		writeIndex();
	}

	private static String newDirName() {
		int n = 1;
		while (true) {
			String name = String.valueOf(n);
			boolean used = false;
			for (Entry e : index.list) if (name.equals(e.dir)) used = true;
			if (!used && !Files.exists(root().resolve(name))) return name;
			n++;
		}
	}

	private static void writeIndex() {
		try {
			Files.createDirectories(root());
			Files.writeString(indexFile(), GSON.toJson(index), StandardCharsets.UTF_8);
		} catch (Exception e) {
			OemerClient.LOGGER.warn("Ordner-Liste konnte nicht gespeichert werden", e);
		}
	}

	public static int count() {
		ensure();
		return index.list.size();
	}

	public static int active() {
		ensure();
		return index.active;
	}

	public static String name(int i) {
		ensure();
		if (i < 0 || i >= index.list.size()) return "";
		return index.list.get(i).name;
	}

	public static String activeName() {
		return name(active());
	}

	// ------------------------------------------------------------ Speichern / Laden

	private static boolean keep(String key) {
		return KEEP.contains(key) || key.startsWith("key_key.oemerclient")
				|| (OemerConfig.get().sharedKeys && key.startsWith("key_"));
	}

	private static Map<String, String> read(Path p) throws Exception {
		Map<String, String> map = new LinkedHashMap<>();
		if (!Files.isRegularFile(p)) return map;
		for (String line : Files.readAllLines(p, StandardCharsets.UTF_8)) {
			int i = line.indexOf(':');
			if (i <= 0) continue;
			map.put(line.substring(0, i), line.substring(i + 1));
		}
		return map;
	}

	private static void write(Path p, Map<String, String> map) throws Exception {
		List<String> lines = new ArrayList<>();
		for (var e : map.entrySet()) lines.add(e.getKey() + ":" + e.getValue());
		Files.createDirectories(p.getParent());
		Files.write(p, lines, StandardCharsets.UTF_8);
	}

	/** Deine jetzigen Einstellungen (Minecraft + Ömer) in diesen Ordner schreiben. */
	private static void saveCurrentTo(Path dir) {
		Minecraft mc = Minecraft.getInstance();
		try {
			Files.createDirectories(dir);
			mc.options.save();
			Map<String, String> out = new LinkedHashMap<>();
			for (var e : read(mc.options.getFile().toPath()).entrySet()) {
				if (!KEEP.contains(e.getKey()) && !e.getKey().startsWith("key_key.oemerclient")) out.put(e.getKey(), e.getValue());
			}
			write(dir.resolve("options.txt"), out);
			OemerConfig.save();
			Files.copy(OemerConfig.file(), dir.resolve("oemer.json"), StandardCopyOption.REPLACE_EXISTING);
		} catch (Exception e) {
			OemerClient.LOGGER.warn("Ordner {} konnte nicht gespeichert werden", dir, e);
		}
	}

	/** Speichert den aktiven Ordner (z. B. beim Schließen vom Menü). */
	public static void saveActive() {
		ensure();
		saveCurrentTo(dir(index.list.get(index.active)));
	}

	private static void loadFrom(Path dir) {
		Minecraft mc = Minecraft.getInstance();
		String packBefore = OemerConfig.get().packSignature();
		boolean dhBefore = OemerConfig.get().distantHorizons;
		Path saved = dir.resolve("options.txt");
		if (Files.isRegularFile(saved)) {
			try {
				int oldGui = mc.options.guiScale().get();
				Path options = mc.options.getFile().toPath();
				Map<String, String> current = read(options);
				for (var e : read(saved).entrySet()) {
					if (!keep(e.getKey())) current.put(e.getKey(), e.getValue());
				}
				write(options, current);
				KeyMapping.releaseAll();
				mc.options.load();
				KeyMapping.resetMapping();
				afterOptions(mc, oldGui);
			} catch (Exception e) {
				OemerClient.LOGGER.warn("Minecraft-Einstellungen aus {} konnten nicht geladen werden", dir, e);
			}
		}
		OemerConfig loaded = OemerConfig.read(dir.resolve("oemer.json"));
		if (loaded != null) OemerConfig.adopt(loaded, GLOBAL);
		afterOemer(mc, packBefore, dhBefore);
	}

	private static void afterOptions(Minecraft mc, int oldGui) {
		if (mc.options.guiScale().get() != oldGui) mc.resizeGui();
		if (mc.level != null) mc.levelExtractor.allChanged();
		mc.options.broadcastOptions();
	}

	private static void afterOemer(Minecraft mc, String packBefore, boolean dhBefore) {
		OemerConfig c = OemerConfig.get();
		if (c.distantHorizons != dhBefore) DistantHorizonsBridge.changed();
		if (!c.packSignature().equals(packBefore)) LooksPack.apply(mc);
		MobHider.changed();
	}

	/** Die jetzigen Minecraft-Einstellungen (ohne Tasten und Fenster) – für Ultra FPS zum Zurückholen. */
	public static Map<String, String> snapshotOptions() {
		Minecraft mc = Minecraft.getInstance();
		Map<String, String> out = new LinkedHashMap<>();
		try {
			mc.options.save();
			for (var e : read(mc.options.getFile().toPath()).entrySet()) {
				if (!KEEP.contains(e.getKey()) && !e.getKey().startsWith("key_")) out.put(e.getKey(), e.getValue());
			}
		} catch (Exception e) {
			OemerClient.LOGGER.warn("Einstellungen konnten nicht gemerkt werden", e);
		}
		return out;
	}

	/** Gemerkte Minecraft-Einstellungen wieder einsetzen. */
	public static void restoreOptions(Map<String, String> saved) {
		if (saved == null || saved.isEmpty()) return;
		Minecraft mc = Minecraft.getInstance();
		try {
			int oldGui = mc.options.guiScale().get();
			Path options = mc.options.getFile().toPath();
			Map<String, String> current = read(options);
			for (var e : saved.entrySet()) {
				if (!KEEP.contains(e.getKey()) && !e.getKey().startsWith("key_")) current.put(e.getKey(), e.getValue());
			}
			write(options, current);
			mc.options.load();
			afterOptions(mc, oldGui);
		} catch (Exception e) {
			OemerClient.LOGGER.warn("Einstellungen konnten nicht zurückgeholt werden", e);
		}
	}

	// ------------------------------------------------------------ Aktionen

	/** Zu einem anderen Ordner wechseln: jetzigen speichern, anderen laden. */
	public static void switchTo(int i) {
		ensure();
		i = Math.floorMod(i, index.list.size());
		if (i == index.active) return;
		saveActive();
		index.active = i;
		writeIndex();
		loadFrom(dir(index.list.get(i)));
		say("§fOrdner §l" + activeName() + " §ageladen");
	}

	public static void next() {
		switchTo(active() + 1);
	}

	/**
	 * Neuen Ordner anlegen und direkt hineinwechseln.
	 * fresh = alles wie bei einem neuen Minecraft, sonst eine Kopie deiner jetzigen Einstellungen.
	 */
	public static void create(String name, boolean fresh) {
		ensure();
		saveActive();
		Entry e = new Entry();
		e.name = name == null || name.isBlank() ? "Ordner " + (index.list.size() + 1) : name.trim();
		e.dir = newDirName();
		index.list.add(e);
		index.active = index.list.size() - 1;
		if (fresh) resetToDefaults();
		saveCurrentTo(dir(e));
		writeIndex();
		say("§fNeuer Ordner §l" + e.name + (fresh ? " §7(wie neu)" : " §7(mit deinen Einstellungen)"));
	}

	public static void rename(int i, String name) {
		ensure();
		if (i < 0 || i >= index.list.size() || name == null || name.isBlank()) return;
		index.list.get(i).name = name.trim().length() > 24 ? name.trim().substring(0, 24) : name.trim();
		writeIndex();
	}

	/** Ordner löschen (nicht den aktiven und nicht den letzten). */
	public static boolean delete(int i) {
		ensure();
		if (index.list.size() <= 1 || i == index.active || i < 0 || i >= index.list.size()) return false;
		Path d = dir(index.list.get(i));
		index.list.remove(i);
		if (i < index.active) index.active--;
		writeIndex();
		try (var walk = Files.walk(d)) {
			walk.sorted(Comparator.reverseOrder()).forEach(p -> {
				try {
					Files.deleteIfExists(p);
				} catch (Exception ignored) {
				}
			});
		} catch (Exception ignored) {
		}
		return true;
	}

	/** Deine jetzigen Einstellungen in einen anderen Ordner übertragen. */
	public static void copyCurrentTo(int i) {
		ensure();
		if (i < 0 || i >= index.list.size()) return;
		saveCurrentTo(dir(index.list.get(i)));
	}

	/** Deine jetzigen Minecraft-Tasten in alle Ordner schreiben. */
	public static void copyKeysToAll() {
		ensure();
		Minecraft mc = Minecraft.getInstance();
		try {
			mc.options.save();
			Map<String, String> keys = new LinkedHashMap<>();
			for (var e : read(mc.options.getFile().toPath()).entrySet()) {
				if (e.getKey().startsWith("key_") && !e.getKey().startsWith("key_key.oemerclient")) keys.put(e.getKey(), e.getValue());
			}
			for (Entry f : index.list) {
				Path p = dir(f).resolve("options.txt");
				Map<String, String> m = read(p);
				m.putAll(keys);
				write(p, m);
			}
		} catch (Exception e) {
			OemerClient.LOGGER.warn("Tasten konnten nicht in alle Ordner kopiert werden", e);
		}
	}

	/** Minecraft- und Ömer-Einstellungen auf Anfang (wie ein frisch installiertes Minecraft). */
	@SuppressWarnings({"unchecked", "rawtypes"})
	private static void resetToDefaults() {
		Minecraft mc = Minecraft.getInstance();
		String packBefore = OemerConfig.get().packSignature();
		boolean dhBefore = OemerConfig.get().distantHorizons;
		Options o = mc.options;
		int oldGui = o.guiScale().get();
		try {
			java.lang.reflect.Field init = OptionInstance.class.getDeclaredField("initialValue");
			init.setAccessible(true);
			for (java.lang.reflect.Field f : Options.class.getDeclaredFields()) {
				if (java.lang.reflect.Modifier.isStatic(f.getModifiers()) || NO_RESET.contains(f.getName())) continue;
				try {
					f.setAccessible(true);
					Object v = f.get(o);
					if (v instanceof OptionInstance oi) {
						oi.set(init.get(oi));
					} else if (v instanceof Map<?, ?> map) {
						for (Object x : map.values()) if (x instanceof OptionInstance oi) oi.set(init.get(oi));
					}
				} catch (Exception e) {
					OemerClient.LOGGER.debug("Option {} nicht zurückgesetzt", f.getName());
				}
			}
		} catch (Exception e) {
			OemerClient.LOGGER.warn("Minecraft-Einstellungen konnten nicht zurückgesetzt werden", e);
		}
		if (!OemerConfig.get().sharedKeys) {
			for (KeyMapping k : o.keyMappings) {
				if (!k.getName().startsWith("key.oemerclient")) k.setKey(k.getDefaultKey());
			}
		}
		KeyMapping.resetMapping();
		o.save();
		afterOptions(mc, oldGui);
		OemerConfig.adopt(new OemerConfig(), GLOBAL);
		afterOemer(mc, packBefore, dhBefore);
	}

	private static void say(String text) {
		Minecraft mc = Minecraft.getInstance();
		if (mc.player != null) mc.player.sendOverlayMessage(Component.literal(text));
	}
}
