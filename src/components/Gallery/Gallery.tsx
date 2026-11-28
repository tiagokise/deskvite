import { useState } from 'react';
import * as S from './Gallery.styles';

// Fixed picsum ids so the same image is shown on every load (and can be used as wallpaper).
const PHOTO_IDS = [10, 11, 15, 16, 17, 20, 28, 29, 37, 42, 48, 54, 57, 64];

export const galleryImages = PHOTO_IDS.map((id) => ({
  id: String(id),
  thumb: `https://picsum.photos/id/${id}/600/400`,
  full: `https://picsum.photos/id/${id}/1920/1080`,
}));

type GalleryProps = {
  /** Called with the full-size image URL when a picture is clicked. */
  onSelect?: (src: string) => void;
};

export function Gallery({ onSelect }: GalleryProps) {
  const [currentPic, setCurrentPic] = useState<string>(galleryImages[3].id);

  return (
    <S.Gallery $currentPic={currentPic}>
      {galleryImages.map((image) => (
        <img
          key={image.id}
          id={image.id}
          src={image.thumb}
          alt={`Foto ${image.id}`}
          loading="lazy"
          onClick={() => {
            setCurrentPic(image.id);
            onSelect?.(image.full);
          }}
        />
      ))}
    </S.Gallery>
  );
}
