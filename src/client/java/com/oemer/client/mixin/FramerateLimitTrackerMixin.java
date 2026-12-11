package com.oemer.client.mixin;

import com.mojang.blaze3d.platform.FramerateLimitTracker;
import com.oemer.client.OemerConfig;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(FramerateLimitTracker.class)
public abstract class FramerateLimitTrackerMixin {
	@Shadow
	private int framerateLimit;

	@Shadow
	public abstract FramerateLimitTracker.FramerateThrottleReason getThrottleReason();

	// Flüssige Menüs: Minecraft bremst Menüs außerhalb einer Welt auf 60 FPS – wir erlauben bis zu 240
	@Inject(method = "getFramerateLimit", at = @At("HEAD"), cancellable = true)
	private void oemer$smoothMenus(CallbackInfoReturnable<Integer> cir) {
		if (OemerConfig.get().smoothMenus && getThrottleReason() == FramerateLimitTracker.FramerateThrottleReason.OUT_OF_LEVEL_MENU) {
			cir.setReturnValue(Math.min(framerateLimit, 240));
		}
	}
}
