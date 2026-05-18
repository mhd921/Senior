import React, { useEffect, useState } from "react";
import { resolveMediaUrl } from "../utils/mediaUrl";

export default function CarCardSlider({ images = [], name = "Car" }) {
  const safeImages =
    Array.isArray(images) && images.length > 0
      ? images.map((image) => resolveMediaUrl(image))
      : ["/images/cars/default-car.jpg"];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setCurrentIndex(0);
  }, [images]);

  useEffect(() => {
    if (safeImages.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) =>
        prev === safeImages.length - 1 ? 0 : prev + 1
      );
    }, 4000);

    return () => clearInterval(interval);
  }, [safeImages]);

  const goPrev = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? safeImages.length - 1 : prev - 1
    );
  };

  const goNext = () => {
    setCurrentIndex((prev) =>
      prev === safeImages.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <div className="car-slider">
      <img
        src={safeImages[currentIndex]}
        alt={name}
        className="car-image"
      />

      {safeImages.length > 1 && (
        <>
          <button
            type="button"
            className="slider-btn prev-btn"
            onClick={goPrev}
          >
            ‹
          </button>

          <button
            type="button"
            className="slider-btn next-btn"
            onClick={goNext}
          >
            ›
          </button>

          <div className="slider-dots">
            {safeImages.map((_, index) => (
              <span
                key={index}
                className={`dot ${
                  index === currentIndex ? "active-dot" : ""
                }`}
                onClick={() => setCurrentIndex(index)}
              />
            ))}
          </div>

          <div className="slider-counter">
            {currentIndex + 1} / {safeImages.length}
          </div>
        </>
      )}
    </div>
  );
}