import sys, time, torch, json
from diffusers import StableDiffusionXLPipeline, DPMSolverMultistepScheduler
torch.set_num_threads(4)
jobs = json.load(open(sys.argv[1])); out = sys.argv[2]
t = time.time()
pipe = StableDiffusionXLPipeline.from_pretrained('SG161222/RealVisXL_V5.0_Lightning', variant='fp16', torch_dtype=torch.bfloat16, cache_dir=sys.argv[3])
pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config, algorithm_type='sde-dpmsolver++', use_karras_sigmas=True)
pipe.vae.to(torch.float32); pipe.vae.config.force_upcast = False
print('loaded', round(time.time() - t), 's', flush=True)
neg = '(worst quality, low quality, illustration, 3d, 2d, painting, cartoons, sketch), text, watermark, logo, deformed hands, extra fingers, blurry'
for j in jobs:
    for seed in j['seeds']:
        t = time.time(); g = torch.Generator().manual_seed(seed)
        with torch.no_grad():
            lat = pipe(j['prompt'], negative_prompt=neg, width=j.get('w', 768), height=j.get('h', 1344), num_inference_steps=j.get('steps', 6),
                       guidance_scale=j.get('cfg', 1.5), generator=g, output_type='latent').images
            lat = lat.to(torch.float32) / pipe.vae.config.scaling_factor
            img = pipe.vae.decode(lat).sample
        img = pipe.image_processor.postprocess(img, output_type='pil')[0]
        img.save(f"{out}/{j['name']}-{seed}.png"); print(j['name'], seed, round(time.time() - t), 's', flush=True)
