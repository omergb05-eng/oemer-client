package com.oemer.client.feature;

import com.oemer.client.OemerConfig;
import net.minecraft.client.CloudStatus;
import net.minecraft.client.InactivityFpsLimit;
import net.minecraft.client.Minecraft;
import net.minecraft.client.Options;
import net.minecraft.client.PrioritizeChunkUpdates;
import net.minecraft.client.TextureFilteringMethod;
import net.minecraft.server.level.ParticleStatus;

/**
 * Grafik-Stufen Turbo / Low / Mid / High / Super High (setzt die normalen Minecraft-Videoeinstellungen).
 * Turbo ist für schwache PCs: kleinste sinnvolle Sichtweite, alles Teure aus, FPS Boost an, kein FPS-Limit.
 */
public final class GraphicsPresets {
	private GraphicsPresets() {
	}

	public static final int TURBO = 0;
	public static final String[] NAMES = {"Turbo", "Low", "Mid", "High", "Super High"};
	public static final String[] HINTS = {"Schwacher PC: max. FPS", "Max. FPS für PvP", "Ausgewogen", "Schön", "Alles an"};

	public static void apply(int level) {
		level = Math.max(0, Math.min(NAMES.length - 1, level));
		Options o = Minecraft.getInstance().options;
		OemerConfig c = OemerConfig.get();
		int[] render = {4, 6, 10, 16, 24};
		int[] sim = {5, 5, 8, 12, 16};
		int[] blend = {0, 0, 2, 5, 7};
		double[] entity = {0.5, 0.5, 0.75, 1.0, 1.5};
		final int lv = level;
		boolean turbo = level == TURBO;
		set(() -> o.renderDistance().set(render[lv]));
		set(() -> o.simulationDistance().set(sim[lv]));
		set(() -> o.particles().set(lv <= 1 ? ParticleStatus.MINIMAL : lv == 2 ? ParticleStatus.DECREASED : ParticleStatus.ALL));
		set(() -> o.entityShadows().set(lv >= 2));
		set(() -> o.cloudStatus().set(lv <= 1 ? CloudStatus.OFF : lv == 2 ? CloudStatus.FAST : CloudStatus.FANCY));
		set(() -> o.biomeBlendRadius().set(blend[lv]));
		set(() -> o.ambientOcclusion().set(lv >= 2));
		set(() -> o.cutoutLeaves().set(lv >= 2));
		set(() -> o.improvedTransparency().set(lv >= 4));
		set(() -> o.entityDistanceScaling().set(entity[lv]));
		set(() -> o.chunkSectionFadeInTime().set(lv <= 1 ? 0.0 : 0.75));
		set(() -> o.weatherRadius().set(lv <= 1 ? 3 : 10));
		set(() -> o.vignette().set(lv >= 2));
		set(() -> o.prioritizeChunkUpdates().set(lv <= 1 ? PrioritizeChunkUpdates.NONE : PrioritizeChunkUpdates.PLAYER_AFFECTED));
		if (turbo) {
			// kein FPS-Limit, kein VSync (sonst bleibt es bei 60/144), Texturen ohne teure Filter
			set(() -> o.enableVsync().set(false));
			set(() -> o.framerateLimit().set(260));
			set(() -> o.textureFiltering().set(TextureFilteringMethod.NONE));
			set(() -> o.inactivityFpsLimit().set(InactivityFpsLimit.AFK));
			c.fpsBoost = true;
			if (c.distantHorizons) {
				c.distantHorizons = false; // Distant Horizons frisst auf schwachen PCs am meisten
				DistantHorizonsBridge.changed();
			}
		}
		o.save();
		c.graphicsLevel = level;
		OemerConfig.save();
	}

	private static void set(Runnable r) {
		try {
			r.run();
		} catch (Exception e) {
			com.oemer.client.OemerClient.LOGGER.debug("Grafik-Einstellung übersprungen", e);
		}
	}
}
