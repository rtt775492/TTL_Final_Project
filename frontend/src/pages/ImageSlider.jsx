// // import { useEffect, useState } from "react";
// // import { MdChevronLeft, MdChevronRight } from "react-icons/md";
// // import "./ImageSlider.css";

// // export default function ImageSlider({ images }) {
// //   const [index, setIndex] = useState(0);

// //   // Auto slide every 5 seconds
// //   useEffect(() => {
// //     const interval = setInterval(() => {
// //       setIndex((prev) => (prev + 1) % images.length);
// //     }, 5000);

// //     return () => clearInterval(interval);
// //   }, [images.length]);

// //   const prevIndex = (index - 1 + images.length) % images.length;
// //   const nextIndex = (index + 1) % images.length;

// //   return (
// //     <div className="slider-container">
// //       <img
// //         src={images[prevIndex]} 
// //         className="slider-image prev"
// //         onClick={() => setIndex(prevIndex)}
// //         alt="Previous"
// //       />

// //       <img
// //         src={images[index]}
// //         className="slider-image active"
// //         alt="Active"
// //       />

// //       <img
// //         src={images[nextIndex]}
// //         className="slider-image next"
// //         onClick={() => setIndex(nextIndex)}
// //         alt="Next"
// //       />
// //     </div>
// //   );
// // }


// import { useEffect, useState } from "react";
// import { MdChevronLeft, MdChevronRight } from "react-icons/md";
// import "./ImageSlider.css";

// export default function ImageSlider({ images }) {
//   const [index, setIndex] = useState(0);

//   // Auto slide every 5 seconds
//   useEffect(() => {
//     const interval = setInterval(() => {
//       setIndex((prev) => (prev + 1) % images.length);
//     }, 5000);

//     return () => clearInterval(interval);
//   }, [images.length]);

//   const prevIndex = (index - 1 + images.length) % images.length;
//   const nextIndex = (index + 1) % images.length;

//   return (
//     <div className="slider-container">
//       <button className="slider-btn left" onClick={() => setIndex(prevIndex)}>
//         <MdChevronLeft size={30} />
//       </button>

//       <img
//         src={images[prevIndex]}
//         className="slider-image prev"
//         onClick={() => setIndex(prevIndex)}
//         alt="Previous"
//       />

//       <img
//         src={images[index]}
//         className="slider-image active"
//         alt="Active"
//       />

//       <img
//         src={images[nextIndex]}
//         className="slider-image next"
//         onClick={() => setIndex(nextIndex)}
//         alt="Next"
//       />

//       <button className="slider-btn right" onClick={() => setIndex(nextIndex)}>
//         <MdChevronRight size={30} />
//       </button>
//     </div>
//   );
// }


import { useEffect, useState, useRef } from "react";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import "./ImageSlider.css";

export default function ImageSlider({ images }) {
  const [index, setIndex] = useState(0);
  const intervalRef = useRef(null);

  const startAutoPlay = () => {
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 5000);
  };

  useEffect(() => {
    startAutoPlay();
    return () => clearInterval(intervalRef.current);
  }, [images.length]);

  const prevIndex = (index - 1 + images.length) % images.length;
  const nextIndex = (index + 1) % images.length;

  const goPrev = () => {
    setIndex(prevIndex);
    startAutoPlay(); // reset timer
  };

  const goNext = () => {
    setIndex(nextIndex);
    startAutoPlay(); // reset timer
  };

  return (
    <div className="slider-container">
      <button className="slider-btn left" onClick={goPrev}>
        <MdChevronLeft size={30} />
      </button>

      <img
        src={images[prevIndex]}
        className="slider-image prev"
        onClick={goPrev}
        alt="Previous"
      />

      <img
        src={images[index]}
        className="slider-image active"
        alt="Active"
      />

      <img
        src={images[nextIndex]}
        className="slider-image next"
        onClick={goNext}
        alt="Next"
      />

      <button className="slider-btn right" onClick={goNext}>
        <MdChevronRight size={30} />
      </button>
    </div>
  );
}
