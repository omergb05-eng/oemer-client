package com.oemer.client.feature;

import com.oemer.client.OemerConfig;
import net.minecraft.client.Minecraft;
import net.minecraft.client.resources.sounds.SimpleSoundInstance;
import net.minecraft.client.resources.sounds.SoundInstance;
import net.minecraft.resources.Identifier;
import net.minecraft.sounds.SoundSource;
import net.minecraft.util.RandomSource;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;

/**
 * Armor HUD Sounds: warnt mit einem Ton, wenn Rüstung oder das Item in der Hand fast kaputt ist,
 * und spielt einen eigenen Sound + rote Meldung, wenn ein Rüstungsteil wirklich kaputt geht.
 */
public final class ArmorAlerts {
	private ArmorAlerts() {
	}

	private static final EquipmentSlot[] SLOTS = {EquipmentSlot.HEAD, EquipmentSlot.CHEST, EquipmentSlot.LEGS,
			EquipmentSlot.FEET, EquipmentSlot.OFFHAND, EquipmentSlot.MAINHAND};
	private static final String[] SLOT_NAMES = {"Helm", "Brustplatte", "Hose", "Schuhe", "Zweithand", "Hand"};
	private static final Item[] items = new Item[SLOTS.length];
	private static final int[] left = new int[SLOTS.length];
	private static final float[] frac = new float[SLOTS.length];
	private static long brokeNs;
	private static String brokeText = "";
	private static long warnNs;

	public static void tick(Minecraft mc) {
		OemerConfig c = OemerConfig.get();
		if (mc.player == null || !c.armorHud) {
			java.util.Arrays.fill(items, null);
			return;
		}
		float warn = OemerConfig.ARMOR_WARN[Math.floorMod(c.armorWarnAt, OemerConfig.ARMOR_WARN.length)];
		for (int i = 0; i < SLOTS.length; i++) {
			ItemStack s = mc.player.getItemBySlot(SLOTS[i]);
			Item prev = items[i];
			if (s.isEmpty() || !s.isDamageableItem()) {
				// vorher fast kaputt, jetzt weg → kaputt gegangen (Hand nicht: da wechselt man ja die Slots)
				if (prev != null && SLOTS[i] != EquipmentSlot.MAINHAND && s.isEmpty() && left[i] <= 3) broke(c, SLOT_NAMES[i]);
				items[i] = null;
				continue;
			}
			int max = s.getMaxDamage(), l = max - s.getDamageValue();
			float f = max <= 0 ? 1f : l / (float) max;
			if (s.getItem() == prev && frac[i] > warn && f <= warn) warn(c);
			items[i] = s.getItem();
			left[i] = l;
			frac[i] = f;
		}
	}

	private static void warn(OemerConfig c) {
		warnNs = System.nanoTime();
		if (!c.armorSounds) return;
		play("block.note_block.bell", 0.7f, 0.7f);
		play("block.note_block.bell", 0.5f, 0.55f);
	}

	private static void broke(OemerConfig c, String what) {
		brokeNs = System.nanoTime();
		brokeText = what + " kaputt!";
		if (!c.armorSounds) return;
		play("block.anvil.land", 0.4f, 1.5f);
		play("item.shield.break", 0.8f, 0.8f);
	}

	private static void play(String id, float volume, float pitch) {
		try {
			Minecraft.getInstance().getSoundManager().play(new SimpleSoundInstance(Identifier.withDefaultNamespace(id), SoundSource.PLAYERS,
					volume, pitch, RandomSource.create(), false, 0, SoundInstance.Attenuation.NONE, 0, 0, 0, true));
		} catch (Exception ignored) {
		}
	}

	/** 0..1: wie stark die Anzeige gerade „kaputt“-wackelt/rot blinkt (2 Sekunden lang). */
	public static float broken() {
		float t = (System.nanoTime() - brokeNs) / 1e9f;
		return brokeNs == 0 || t > 2f ? 0f : 1f - t / 2f;
	}

	public static String brokenText() {
		return brokeText;
	}

	/** 0..1: kurzes Aufleuchten nach der Warnung. */
	public static float warned() {
		float t = (System.nanoTime() - warnNs) / 1e9f;
		return warnNs == 0 || t > 1.2f ? 0f : 1f - t / 1.2f;
	}
}
