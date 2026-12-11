package com.oemer.client.mixin;

import com.oemer.client.feature.FpsBoost;
import net.minecraft.client.renderer.blockentity.BlockEntityRenderDispatcher;
import net.minecraft.client.renderer.blockentity.BlockEntityRenderer;
import net.minecraft.client.renderer.blockentity.state.BlockEntityRenderState;
import net.minecraft.client.renderer.feature.ModelFeatureRenderer;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.phys.Vec3;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(BlockEntityRenderDispatcher.class)
public abstract class BlockEntityRenderDispatcherMixin {
	@Shadow
	private Vec3 cameraPos;

	@Shadow
	public abstract <E extends BlockEntity, S extends BlockEntityRenderState> BlockEntityRenderer<E, S> getRenderer(E blockEntity);

	// FPS Boost: weit entfernte Kisten, Schilder, Banner, Köpfe … nicht zeichnen (Beacons usw. bleiben)
	@Inject(method = "tryExtractRenderState", at = @At("HEAD"), cancellable = true)
	private void oemer$cullFar(BlockEntity blockEntity, float partialTick, ModelFeatureRenderer.CrumblingOverlay overlay, boolean flag,
							   CallbackInfoReturnable<BlockEntityRenderState> cir) {
		if (!FpsBoost.cullBlockEntity(blockEntity, cameraPos)) return;
		BlockEntityRenderer<BlockEntity, BlockEntityRenderState> r = getRenderer(blockEntity);
		if (r != null && r.shouldRenderOffScreen()) return;
		cir.setReturnValue(null);
	}
}
