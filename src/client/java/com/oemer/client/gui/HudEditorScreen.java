package com.oemer.client.gui;

import com.mojang.blaze3d.platform.InputConstants;
import com.oemer.client.OemerConfig;
import com.oemer.client.feature.HudLayout;
import net.minecraft.client.gui.GuiGraphicsExtractor;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.client.input.MouseButtonEvent;
import net.minecraft.network.chat.Component;

/**
 * HUD anpassen: jede Anzeige (Info-HUD, Musik, Rüstung, FPS …) mit der Maus ziehen,
 * mit dem Mausrad größer/kleiner machen, Rechtsklick = zurück an den Standard-Platz.
 */
public class HudEditorScreen extends Screen {
	private final Screen parent;
	private String drag;
	private String hover;
	private long openNs;

	public HudEditorScreen(Screen parent) {
		super(Component.literal("HUD anpassen"));
		this.parent = parent;
	}

	@Override
	protected void init() {
		HudLayout.editing = true;
		openNs = System.nanoTime();
		int bw = 110, y = this.height - 30;
		this.addRenderableWidget(new OmerWidgets.Flat(this.width / 2 - bw - 4, y, bw, 20, "Alles zurücksetzen", () -> {
			HudLayout.resetAll();
			OemerConfig.save();
		}).style(OmerWidgets.Style.GLASS));
		this.addRenderableWidget(new OmerWidgets.Flat(this.width / 2 + 4, y, bw, 20, "Fertig", this::onClose).style(OmerWidgets.Style.PRIMARY));
	}

	@Override
	public boolean isPauseScreen() {
		return false;
	}

	/** Welcher HUD-Teil liegt unter der Maus (der zuletzt gezeichnete gewinnt)? */
	private String at(double mx, double my) {
		String found = null;
		for (String id : HudLayout.IDS) {
			float[] b = HudLayout.screenBox(id, this.width, this.height);
			if (b != null && mx >= b[0] && mx <= b[0] + b[2] && my >= b[1] && my <= b[1] + b[3]) found = id;
		}
		return found;
	}

	@Override
	public void extractBackground(GuiGraphicsExtractor g, int mouseX, int mouseY, float delta) {
		// kein Blur: du sollst dein HUD sehen
		g.fill(0, 0, this.width, this.height, 0x30000000);
	}

	@Override
	public void extractRenderState(GuiGraphicsExtractor g, int mouseX, int mouseY, float delta) {
		hover = drag != null ? drag : at(mouseX, mouseY);
		float t = Math.min(1f, (System.nanoTime() - openNs) / 300e6f);
		float pulse = 0.5f + 0.5f * (float) Math.sin(System.nanoTime() / 2.5e8);
		for (int i = 0; i < HudLayout.IDS.length; i++) {
			String id = HudLayout.IDS[i];
			float[] b = HudLayout.screenBox(id, this.width, this.height);
			if (b == null) continue;
			int x = Math.round(b[0]) - 2, y = Math.round(b[1]) - 2, w = Math.round(b[2]) + 4, h = Math.round(b[3]) + 4;
			boolean hot = id.equals(hover);
			boolean on = HudLayout.enabled(id);
			int a = Math.round((hot ? 0xD0 : 0x50 + 0x30 * pulse) * t);
			Draw.round(g, x, y, w, h, 4, hot ? Theme.accent(0x26) : Theme.white(0x0C));
			Draw.roundBorder(g, x, y, w, h, 4, hot ? Theme.accent(a) : Theme.white(a));
			String label = HudLayout.NAMES[i] + (on ? "" : " · aus") + " · " + Math.round(HudLayout.scale(id) * 100) + " %";
			int lw = Draw.width(label) + 8;
			int ly = y - 13 < 2 ? y + h + 2 : y - 13;
			Draw.round(g, x, ly, lw, 11, 3, hot ? Theme.accent(0xE0) : 0xC00B0B0F);
			Draw.text(g, label, x + 4, ly + 2, hot && (Theme.accent() & 0xFFFFFF) == 0xFFFFFF ? 0xFF0B0B0F : Theme.TEXT);
		}
		// Hilfe unten über den Knöpfen (oben sitzt die AFK-Anzeige)
		String help = "Ziehen = verschieben · Mausrad = Größe · Rechtsklick = zurücksetzen";
		int hw = Draw.width(help) + 16, hy = this.height - 52;
		Draw.round(g, this.width / 2 - hw / 2, hy, hw, 16, 8, 0xC00B0B0F);
		Draw.centered(g, help, this.width / 2, hy + 4, Theme.TEXT);
		super.extractRenderState(g, mouseX, mouseY, delta);
	}

	@Override
	public boolean mouseClicked(MouseButtonEvent event, boolean doubleClick) {
		if (super.mouseClicked(event, doubleClick)) return true;
		String id = at(event.x(), event.y());
		if (id == null) return false;
		if (event.button() == InputConstants.MOUSE_BUTTON_RIGHT) {
			HudLayout.reset(id);
			OemerConfig.save();
		} else {
			drag = id;
		}
		return true;
	}

	@Override
	public boolean mouseDragged(MouseButtonEvent event, double dx, double dy) {
		if (drag != null) {
			HudLayout.move(drag, (float) dx, (float) dy, this.width, this.height);
			return true;
		}
		return super.mouseDragged(event, dx, dy);
	}

	@Override
	public boolean mouseReleased(MouseButtonEvent event) {
		if (drag != null) {
			drag = null;
			OemerConfig.save();
			return true;
		}
		return super.mouseReleased(event);
	}

	@Override
	public boolean mouseScrolled(double mx, double my, double sx, double sy) {
		String id = at(mx, my);
		if (id == null || sy == 0) return false;
		HudLayout.resize(id, sy > 0 ? 1.08f : 1 / 1.08f);
		OemerConfig.save();
		return true;
	}

	@Override
	public void onClose() {
		HudLayout.editing = false;
		OemerConfig.save();
		this.minecraft.gui.setScreen(parent);
	}

	@Override
	public void removed() {
		HudLayout.editing = false;
	}
}
