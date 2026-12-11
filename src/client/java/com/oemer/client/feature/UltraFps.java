package com.oemer.client.feature;

import com.oemer.client.OemerConfig;
import net.minecraft.client.CloudStatus;
import net.minecraft.client.Minecraft;
import net.minecraft.client.Options;
import net.minecraft.server.level.ParticleStatus;

import java.util.HashMap;
import java.util.Map;

/**
 * Ultra FPS: setzt wirklich alles auf minimal (Sichtweite 2, keine Schatten, keine Mipmaps, keine Menü-Effekte,
 * Mobs/Kisten nur ganz nah). Beim Ausschalten kommen deine vorherigen Einstellungen genau so zurück.
 */
public final class UltraFps {
	private UltraFps() {
	}

	private static final String OEMER = "oemer.";

	public static void set(boolean on) {
		OemerConfig c = OemerConfig.get();
		if (on == c.ultraFps) return;
		if (on) enable(c);
		else disable(c);
		OemerConfig.save();
	}

	private static void enable(OemerConfig c) {
		Map<String, String> backup = new HashMap<>(Folders.snapshotOptions());
		backup.put(OEMER + "fpsBoost", String.valueOf(c.fpsBoost));
		backup.put(OEMER + "menuParticles", String.valueOf(c.menuParticles));
		backup.put(OEMER + "menuBlur", String.valueOf(c.menuBlur));
		backup.put(OEMER + "distantHorizons", String.valueOf(c.distantHorizons));
		backup.put(OEMER + "graphicsLevel", String.valueOf(c.graphicsLevel));
		c.ultraBackup = backup;

		GraphicsPresets.apply(GraphicsPresets.TURBO);
		Options o = Minecraft.getInstance().options;
		set(() -> o.renderDistance().set(2));
		set(() -> o.simulationDistance().set(5));
		set(() -> o.entityDistanceScaling().set(0.5));
		set(() -> o.biomeBlendRadius().set(0));
		set(() -> o.entityShadows().set(false));
		set(() -> o.cloudStatus().set(CloudStatus.OFF));
		set(() -> o.particles().set(ParticleStatus.MINIMAL));
		set(() -> o.ambientOcclusion().set(false));
		set(() -> o.cutoutLeaves().set(false));
		set(() -> o.improvedTransparency().set(false));
		set(() -> o.chunkSectionFadeInTime().set(0.0));
		set(() -> o.menuBackgroundBlurriness().set(0));
		set(() -> o.mipmapLevels().set(0));
		o.save();
		c.ultraFps = true;
		c.fpsBoost = true;
		c.menuParticles = false;
		c.menuBlur = false;
	}

	private static void disable(OemerConfig c) {
		Map<String, String> b = c.ultraBackup == null ? Map.of() : c.ultraBackup;
		c.ultraFps = false;
		Map<String, String> options = new HashMap<>();
		for (var e : b.entrySet()) if (!e.getKey().startsWith(OEMER)) options.put(e.getKey(), e.getValue());
		Folders.restoreOptions(options);
		c.fpsBoost = bool(b, "fpsBoost", c.fpsBoost);
		c.menuParticles = bool(b, "menuParticles", true);
		c.menuBlur = bool(b, "menuBlur", c.menuBlur);
		boolean dh = bool(b, "distantHorizons", c.distantHorizons);
		if (dh != c.distantHorizons) {
			c.distantHorizons = dh;
			DistantHorizonsBridge.changed();
		}
		try {
			c.graphicsLevel = Integer.parseInt(b.getOrDefault(OEMER + "graphicsLevel", "-1"));
		} catch (NumberFormatException e) {
			c.graphicsLevel = -1;
		}
		c.ultraBackup = new HashMap<>();
	}

	private static boolean bool(Map<String, String> b, String key, boolean def) {
		String v = b.get(OEMER + key);
		return v == null ? def : Boolean.parseBoolean(v);
	}

	private static void set(Runnable r) {
		try {
			r.run();
		} catch (Exception e) {
			com.oemer.client.OemerClient.LOGGER.debug("Ultra-FPS-Einstellung übersprungen", e);
		}
	}
}
