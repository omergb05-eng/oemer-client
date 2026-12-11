package com.oemer.client.feature;

import com.oemer.client.OemerConfig;
import net.minecraft.client.Minecraft;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.Identifier;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.MobCategory;
import net.minecraft.world.entity.player.Player;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Mob-Ausblender: ausgewählte Mob-Arten werden gar nicht gezeichnet (weniger Arbeit für die Grafikkarte = mehr FPS). */
public final class MobHider {
	private MobHider() {
	}

	/** Dinge ohne Mob-Kategorie, die man trotzdem ausblenden kann. */
	private static final String[] EXTRA = {"villager", "wandering_trader", "iron_golem", "snow_golem", "item", "experience_orb",
			"armor_stand", "item_frame", "glow_item_frame", "painting", "arrow", "falling_block"};

	public record Kind(EntityType<?> type, String id, String name, boolean monster) {
	}

	private static List<Kind> kinds;
	private static Set<EntityType<?>> hidden = Collections.emptySet();
	private static int builtFrom = -1;

	/** Alle Mob-Arten fürs Menü, sortiert nach Name. */
	public static List<Kind> kinds() {
		if (kinds == null) {
			List<Kind> list = new ArrayList<>();
			Set<String> extra = Set.of(EXTRA);
			for (EntityType<?> t : BuiltInRegistries.ENTITY_TYPE) {
				Identifier id = BuiltInRegistries.ENTITY_TYPE.getKey(t);
				if (id == null || id.getPath().equals("player")) continue;
				boolean mob = t.getCategory() != MobCategory.MISC;
				if (!mob && !(id.getNamespace().equals("minecraft") && extra.contains(id.getPath()))) continue;
				list.add(new Kind(t, id.toString(), t.getDescription().getString(), t.getCategory() == MobCategory.MONSTER));
			}
			list.sort((a, b) -> a.name().compareToIgnoreCase(b.name()));
			kinds = list;
		}
		return kinds;
	}

	public static boolean isHidden(String id) {
		return OemerConfig.get().hiddenMobs.contains(id);
	}

	public static void set(String id, boolean hide) {
		List<String> list = OemerConfig.get().hiddenMobs;
		list.remove(id);
		if (hide) list.add(id);
		changed();
	}

	/** Alle Monster / alle anderen auf einmal. */
	public static void setGroup(boolean monsters, boolean hide) {
		for (Kind k : kinds()) if (k.monster() == monsters) {
			OemerConfig.get().hiddenMobs.remove(k.id());
			if (hide) OemerConfig.get().hiddenMobs.add(k.id());
		}
		changed();
	}

	public static void clear() {
		OemerConfig.get().hiddenMobs.clear();
		changed();
	}

	public static void changed() {
		builtFrom = -1;
	}

	/** true = dieses Entity nicht zeichnen. Spieler und das Reittier/die Kamera bleiben immer sichtbar. */
	public static boolean hide(Entity e) {
		OemerConfig c = OemerConfig.get();
		if (!c.mobHider || c.hiddenMobs.isEmpty() || e instanceof Player) return false;
		int stamp = c.hiddenMobs.hashCode() ^ System.identityHashCode(c.hiddenMobs);
		if (stamp != builtFrom) {
			Set<EntityType<?>> set = new HashSet<>();
			for (String id : c.hiddenMobs) {
				Identifier key = Identifier.tryParse(id);
				if (key != null) BuiltInRegistries.ENTITY_TYPE.getOptional(key).ifPresent(set::add);
			}
			hidden = set;
			builtFrom = stamp;
		}
		if (!hidden.contains(e.getType())) return false;
		Minecraft mc = Minecraft.getInstance();
		return e != mc.getCameraEntity() && (mc.player == null || mc.player.getVehicle() != e);
	}
}
