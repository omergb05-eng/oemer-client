package com.oemer.client.mixin;

import com.oemer.client.OemerConfig;
import net.minecraft.client.renderer.entity.EntityRenderer;
import net.minecraft.client.renderer.entity.state.EntityRenderState;
import net.minecraft.world.entity.Entity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(EntityRenderer.class)
public class EntityRendererMixin {
	// Low Fire: brennende Mobs und Spieler ohne Flammen zeichnen
	@Inject(method = "extractRenderState(Lnet/minecraft/world/entity/Entity;Lnet/minecraft/client/renderer/entity/state/EntityRenderState;F)V", at = @At("TAIL"))
	private void oemer$noEntityFire(Entity entity, EntityRenderState state, float partialTick, CallbackInfo ci) {
		OemerConfig c = OemerConfig.get();
		if (c.lowFire && c.lowFireOthers) state.displayFireAnimation = false;
	}
}
