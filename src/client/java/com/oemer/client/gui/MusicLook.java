package com.oemer.client.gui;

import com.oemer.client.feature.Music;
import com.oemer.client.feature.Spotify;
import com.oemer.client.feature.Textures;
import net.minecraft.client.gui.GuiGraphicsExtractor;

import java.awt.image.BufferedImage;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Gemeinsame Bausteine für Musik-HUD und Musik-Seite: Cover, Cover-Farbe, Equalizer, Lauftext, Fortschritt. */
public final class MusicLook {
	private MusicLook() {
	}

	private static final Map<String, Integer> COVER_COLORS = new ConcurrentHashMap<>();

	/** Cover als Textur (oder null, solange es lädt). */
	public static Textures.Tex cover(Music.Now now, String slot) {
		if (now == null) return null;
		BufferedImage img = Spotify.cover(now.imageUrl());
		return img == null ? null : Textures.image(slot, now.imageUrl(), img);
	}

	/** Kräftigste Farbe vom Cover (einmal berechnet), sonst die Akzentfarbe. */
	public static int coverColor(Music.Now now) {
		if (now == null || now.imageUrl() == null || now.imageUrl().isEmpty()) return Theme.accent();
		Integer c = COVER_COLORS.get(now.imageUrl());
		if (c != null) return c;
		BufferedImage img = Spotify.cover(now.imageUrl());
		if (img == null) return Theme.accent();
		int col = com.oemer.client.feature.Looks.vividColor(img);
		COVER_COLORS.put(now.imageUrl(), col);
		return col;
	}

	/** Kleiner Equalizer: 4 Balken, die tanzen, solange Musik läuft (bei Pause flach). */
	public static void equalizer(GuiGraphicsExtractor g, int x, int y, int h, int color, boolean playing, float time) {
		for (int i = 0; i < 4; i++) {
			float k = playing
					? 0.25f + 0.75f * Math.abs((float) Math.sin(time * (5.1f + i * 1.7f) + i * 1.3f) * (float) Math.cos(time * (1.9f + i * 0.6f)))
					: 0.18f;
			int bh = Math.max(1, Math.round(h * k));
			g.fill(x + i * 3, y + h - bh, x + i * 3 + 2, y + h, color);
		}
	}

	/** Text, der langsam durchläuft, wenn er nicht passt. */
	public static void marquee(GuiGraphicsExtractor g, String s, int x, int y, int w, int color, float time) {
		int tw = Draw.width(s);
		if (tw <= w) {
			Draw.text(g, s, x, y, color);
			return;
		}
		int gap = 28;
		float cycle = (tw + gap) / 22f;           // Sekunden für eine Runde
		float t = (time % (cycle + 2f)) - 1.5f;   // kurz am Anfang stehen bleiben
		int off = Math.round(Math.max(0, Math.min(cycle, t)) * 22f);
		g.enableScissor(x, y - 1, x + w, y + 9);
		Draw.text(g, s, x - off, y, color);
		Draw.text(g, s, x - off + tw + gap, y, color);
		g.disableScissor();
	}

	/** Fortschritt mit Verlauf und leuchtendem Punkt am Ende. */
	public static void progress(GuiGraphicsExtractor g, int x, int y, int w, float f, int color) {
		f = Math.max(0, Math.min(1, f));
		Draw.round(g, x, y, w, 2, 1, Theme.white(0x26));
		int fw = Math.max(2, Math.round(w * f));
		Draw.hGradient(g, x, y, fw, 2, Draw.alpha(color, 0xB0), Draw.mix(color, 0xFFFFFFFF, 0.35f));
		Draw.glow(g, x + fw, y + 1, 6, color, 0x90);
		Draw.round(g, x + fw - 2, y - 1, 4, 4, 2, 0xFFFFFFFF);
	}

	public static float seconds() {
		return (System.nanoTime() / 1_000_000L % 10_000_000L) / 1000f;
	}
}
