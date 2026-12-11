package com.oemer.client.feature;

import com.oemer.client.OemerConfig;
import com.oemer.client.gui.Draw;
import com.oemer.client.gui.Theme;
import net.minecraft.client.DeltaTracker;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphicsExtractor;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.ExperienceOrb;
import net.minecraft.world.entity.boss.enderdragon.EnderDragon;
import net.minecraft.world.entity.boss.wither.WitherBoss;
import net.minecraft.world.entity.item.ItemEntity;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.phys.Vec3;

/**
 * FPS Boost: zeichnet weit entfernte Entities und Block-Entities (Kisten, Schilder, Banner …) nicht mehr,
 * spart Menü-Effekte und zeigt auf Wunsch die FPS an. Zusammen mit der Turbo-Grafik und Sodium bringt das am meisten.
 */
public final class FpsBoost {
	private FpsBoost() {
	}

	public static final String[] RANGE_NAMES = {"24 Blöcke", "32 Blöcke", "48 Blöcke", "64 Blöcke"};
	public static final int[] RANGES = {24, 32, 48, 64};
	/** Items und XP-Kugeln sind klein – die braucht man nur in der Nähe. */
	private static final int SMALL_RANGE = 20;

	public static boolean on() {
		return OemerConfig.get().fpsBoost || OemerConfig.get().ultraFps;
	}

	/** Sparsame Menüs: keine Lichtflecken, keine Schatten, weniger Partikel. */
	public static boolean lite() {
		OemerConfig c = OemerConfig.get();
		return c.ultraFps || c.fpsBoost && c.fpsLiteMenus;
	}

	private static int range(int idx) {
		return RANGES[Math.floorMod(idx, RANGES.length)];
	}

	/** true = dieses Entity nicht zeichnen. */
	public static boolean cullEntity(Entity e, double camX, double camY, double camZ) {
		if (!on() || e instanceof Player || e instanceof EnderDragon || e instanceof WitherBoss) return false;
		Minecraft mc = Minecraft.getInstance();
		if (e == mc.getCameraEntity() || mc.player != null && mc.player.getVehicle() == e) return false;
		OemerConfig c = OemerConfig.get();
		boolean ultra = c.ultraFps;
		boolean small = e instanceof ItemEntity || e instanceof ExperienceOrb;
		int r;
		if (small) {
			if (!ultra && !c.fpsCullSmall) return false;
			r = ultra ? 12 : SMALL_RANGE;
		} else {
			if (!ultra && !c.fpsCullEntities) return false;
			r = ultra ? 16 : range(c.fpsEntityRange);
		}
		return e.distanceToSqr(camX, camY, camZ) > (double) r * r;
	}

	/** true = diese Block-Entity (Kiste, Schild, Kopf …) nicht zeichnen. */
	public static boolean cullBlockEntity(BlockEntity be, Vec3 cam) {
		if (!on() || cam == null) return false;
		OemerConfig c = OemerConfig.get();
		if (!c.ultraFps && !c.fpsCullBlocks) return false;
		int r = c.ultraFps ? 16 : range(c.fpsBlockRange);
		var p = be.getBlockPos();
		return cam.distanceToSqr(p.getX() + 0.5, p.getY() + 0.5, p.getZ() + 0.5) > (double) r * r;
	}

	// ------------------------------------------------------------ FPS-Anzeige

	private static float shown = -1;
	private static float colorMix;
	private static long lastNs;

	public static void renderCounter(GuiGraphicsExtractor g, DeltaTracker tracker) {
		OemerConfig c = OemerConfig.get();
		Minecraft mc = Minecraft.getInstance();
		if (!(c.fpsCounter || HudLayout.editing) || mc.player == null || mc.gui.hud.isHidden()) return;
		long now = System.nanoTime();
		float dt = lastNs == 0 ? 0f : Math.min(0.1f, (now - lastNs) / 1e9f);
		lastNs = now;
		int fps = mc.getFps();
		// Zahl zählt weich hoch/runter statt zu springen
		shown = shown < 0 ? fps : Draw.approach(shown, fps, 8f, dt);
		float good = fps >= 120 ? 1f : fps >= 60 ? 0.5f : 0f;
		colorMix = Draw.approach(colorMix, good, 4f, dt);
		int col = colorMix > 0.5f ? Draw.mix(0xFFFFD166, Theme.GOOD, (colorMix - 0.5f) * 2f) : Draw.mix(Theme.BAD, 0xFFFFD166, colorMix * 2f);

		String num = String.valueOf(Math.round(shown));
		String label = " FPS";
		int w = Draw.width(num) + Draw.width(label) + 16, h = 14;
		int corner = c.fpsCounterCorner;
		int sw = g.guiWidth(), sh = g.guiHeight(), m = 4;
		int x = corner % 2 == 0 ? m : sw - m - w;
		int y = corner < 2 ? m : sh - m - h;
		HudLayout.begin(g, "fps");
		HudLayout.report(x, y, w, h);
		Draw.round(g, x, y, w, h, 7, 0xA00B0B0F);
		Draw.roundBorder(g, x, y, w, h, 7, Draw.alpha(col, 0x70));
		Draw.round(g, x + 5, y + 5, 4, 4, 2, col);
		Draw.text(g, num, x + 12, y + 3, Theme.TEXT);
		Draw.text(g, label, x + 12 + Draw.width(num), y + 3, Theme.TEXT_DIM);
		HudLayout.end(g);
	}
}
