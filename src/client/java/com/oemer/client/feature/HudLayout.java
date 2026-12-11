package com.oemer.client.feature;

import com.oemer.client.OemerConfig;
import net.minecraft.client.gui.GuiGraphicsExtractor;

import java.util.HashMap;
import java.util.Map;

/**
 * Frei verschiebbare und skalierbare HUD-Teile. Jeder Teil zeichnet sich wie immer an seinem Platz
 * und meldet dabei seinen Kasten; hier wird er dann um deine Verschiebung und Größe verändert.
 */
public final class HudLayout {
	private HudLayout() {
	}

	public static final String[] IDS = {"info", "material", "music", "armor", "fps", "afk"};
	public static final String[] NAMES = {"Info-HUD", "Material List", "Musik-HUD", "Armor HUD", "FPS-Anzeige", "AFK-Anzeige"};
	public static final float MIN = 0.5f, MAX = 2.5f;

	/** Kasten ohne deine Änderung: x, y, Breite, Höhe (GUI-Pixel). */
	private static final Map<String, float[]> BOX = new HashMap<>();
	private static final Map<String, Long> SEEN = new HashMap<>();
	private static String current;
	/** Editor offen: alle Teile mit Beispiel-Inhalt zeigen. */
	public static volatile boolean editing;

	private static float[] layout(String id) {
		float[] v = OemerConfig.get().hudLayout.get(id);
		return v == null || v.length < 3 ? null : v;
	}

	public static void begin(GuiGraphicsExtractor g, String id) {
		current = id;
		g.pose().pushMatrix();
		float[] t = transform(id, g.guiWidth(), g.guiHeight());
		if (t == null) return;
		float[] b = BOX.get(id);
		g.pose().translate(t[0], t[1]);
		g.pose().scale(t[2]);
		g.pose().translate(-b[0], -b[1]);
	}

	/** Meldet den Kasten, den der gerade gezeichnete Teil ohne Verschiebung hätte. */
	public static void report(float x, float y, float w, float h) {
		if (current == null) return;
		BOX.put(current, new float[]{x, y, w, h});
		SEEN.put(current, System.nanoTime());
	}

	public static void end(GuiGraphicsExtractor g) {
		g.pose().popMatrix();
		current = null;
	}

	/** Neue linke obere Ecke + Größe auf dem Bildschirm (immer ganz sichtbar). null = unverändert. */
	private static float[] transform(String id, int sw, int sh) {
		float[] l = layout(id), b = BOX.get(id);
		if (l == null || b == null) return null;
		float s = Math.max(MIN, Math.min(MAX, l[2]));
		float w = b[2] * s, h = b[3] * s;
		float x = b[0] + l[0] * sw, y = b[1] + l[1] * sh;
		x = Math.max(0, Math.min(sw - w, x));
		y = Math.max(0, Math.min(sh - h, y));
		return new float[]{x, y, s};
	}

	/** Wo der Teil gerade auf dem Bildschirm steht: x, y, Breite, Höhe. null = gerade nicht zu sehen. */
	public static float[] screenBox(String id, int sw, int sh) {
		float[] b = BOX.get(id);
		Long seen = SEEN.get(id);
		if (b == null || seen == null || System.nanoTime() - seen > 400_000_000L) return null;
		float[] t = transform(id, sw, sh);
		if (t == null) return b.clone();
		return new float[]{t[0], t[1], b[2] * t[2], b[3] * t[2]};
	}

	public static float scale(String id) {
		float[] l = layout(id);
		return l == null ? 1f : l[2];
	}

	public static void move(String id, float dx, float dy, int sw, int sh) {
		float[] l = OemerConfig.get().hudLayout.computeIfAbsent(id, k -> new float[]{0, 0, 1});
		float[] b = BOX.get(id);
		// aus der sichtbaren Stelle weiterrechnen, damit nichts „springt“, wenn es am Rand klebt
		float[] now = screenBox(id, sw, sh);
		if (b != null && now != null) {
			l[0] = (now[0] + dx - b[0]) / sw;
			l[1] = (now[1] + dy - b[1]) / sh;
		} else {
			l[0] += dx / sw;
			l[1] += dy / sh;
		}
	}

	public static void resize(String id, float factor) {
		float[] l = OemerConfig.get().hudLayout.computeIfAbsent(id, k -> new float[]{0, 0, 1});
		l[2] = Math.max(MIN, Math.min(MAX, l[2] * factor));
	}

	public static void reset(String id) {
		OemerConfig.get().hudLayout.remove(id);
	}

	public static void resetAll() {
		OemerConfig.get().hudLayout.clear();
	}

	/** Ist dieser HUD-Teil eingeschaltet? */
	public static boolean enabled(String id) {
		OemerConfig c = OemerConfig.get();
		return switch (id) {
			case "info" -> c.kitHud;
			case "material" -> c.materialList;
			case "music" -> c.spotifyHud;
			case "armor" -> c.armorHud;
			case "fps" -> c.fpsCounter;
			case "afk" -> c.afkOn;
			default -> false;
		};
	}
}
