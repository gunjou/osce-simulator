import { tex } from './composeSkin'

// potongan atlas 1024 px sebagai thumbnail: wajah depan [128,128,256,256], badan depan [96,784,224,928]
export const thumb = (id: string, part: 'wajah' | 'badan') => ({
  backgroundImage: `url(${tex(id)})`, imageRendering: 'pixelated' as const,
  ...(part === 'wajah' ? { backgroundSize: '800% 800%', backgroundPosition: '14.29% 14.29%' } : { backgroundSize: '800% 711.1%', backgroundPosition: '10.71% 89.09%' }),
})
