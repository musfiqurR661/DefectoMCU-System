import { useCallback, useEffect, useRef, useState } from 'react';

export const useBoardFrame = (selectedImage, currentResult) => {
  const boardFrameRef = useRef(null);
  const boardImageRef = useRef(null);
  const [boardFrame, setBoardFrame] = useState({ left: 0, top: 0, width: 0, height: 0 });

  const updateBoardFrame = useCallback(() => {
    if (!boardFrameRef.current || !boardImageRef.current) return;

    const containerRect = boardFrameRef.current.getBoundingClientRect();
    const imageRect = boardImageRef.current.getBoundingClientRect();

    setBoardFrame({
      left: imageRect.left - containerRect.left,
      top: imageRect.top - containerRect.top,
      width: imageRect.width,
      height: imageRect.height,
    });
  }, []);

  useEffect(() => {
    updateBoardFrame();

    window.addEventListener('resize', updateBoardFrame);

    const observer = typeof ResizeObserver !== 'undefined' && boardImageRef.current
      ? new ResizeObserver(updateBoardFrame)
      : null;

    if (observer && boardImageRef.current) {
      observer.observe(boardImageRef.current);
    }

    return () => {
      window.removeEventListener('resize', updateBoardFrame);
      if (observer) observer.disconnect();
    };
  }, [selectedImage, currentResult, updateBoardFrame]);

  return { boardFrameRef, boardImageRef, boardFrame, updateBoardFrame };
};
