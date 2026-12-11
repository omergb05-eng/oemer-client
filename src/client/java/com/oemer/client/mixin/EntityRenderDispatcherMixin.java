package com.oemer.client.mixin;

import com.oemer.client.feature.FreeCamera;
import net.minecraft.client.renderer.culling.Frustum;
import net.minecraft.client.renderer.entity.EntityRenderDispatcher;
import net.minecraft.world.entity.Entity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(EntityRenderDispatcher.class)
public class EntityRenderDispatcherMixin {
	// Die Kamera selbst ist unsichtbar
	@Inject(method = "shouldRender", at = @At("HEAD"), cancellable = true)
	private void oemer$hideCamera(Entity entity, Frustum frustum, double camX, double camY, double camZ, float partial, CallbackInfoReturnable<Boolean> cir) {
		// FPS Boost: weit entfernte Entities nicht zeichnen
		if (entity instanceof FreeCamera || com.oemer.client.feature.MobHider.hide(entity)
				|| com.oemer.client.feature.FpsBoost.cullEntity(entity, camX, camY, camZ)) {
			cir.setReturnValue(false);
		}
	}
}
