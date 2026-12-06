import { lumaAt } from './image.js';

// Part B6: Stroke scale. The average spacing between strokes (hatch lines or halftone dots) in
// pixels. For a drawn look it should stay roughly constant as the camera moves towards and away
// from the model; run it along the "Dolly in and out" path.
//
//   frame: a captured frame (see Pipeline.capture())
// Returns the average spacing in pixels, or NaN if no strokes were found.
export function strokeSpacing(frame) {
	// TODO (Part B6): Threshold the luminance (lumaAt) into ink and paper, ignoring background
	// pixels (frame.depth == 0). Walk along every row (and every column, since hatching can be at
	// any angle) and record the distance between the starts of consecutive ink runs. Return the
	// mean (or median, which is more robust) distance.
	
	const { width, height, color, depth } = frame;
    const distances = [];
    const threshold = 0.5;

    const scan = (length, getIndex) => {
        let previousStart = -1;
        let wasInk = false;
        let lastVisible = false;

        for (let pos = 0; pos < length; pos++) {
            const i = getIndex(pos);
            const visible = depth[i] > 0;

            // Never measure across background regions.
            if (!visible) {
                previousStart = -1;
                wasInk = false;
                lastVisible = false;
                continue;
            }

            const ink = lumaAt(color, i) < threshold;

            if (ink && !wasInk) {
                if (previousStart >= 0 && lastVisible) {
                    distances.push(pos - previousStart);
                }
                previousStart = pos;
            }

            wasInk = ink;
            lastVisible = true;
        }
    };

    for (let y = 0; y < height; y++) {
        scan(width, x => y * width + x);
    }

    for (let x = 0; x < width; x++) {
        scan(height, y => y * width + x);
    }

    if (distances.length === 0) {
        console.warn("B6: no measurable ink-run pairs found");
        return NaN;
    }

    const sum = distances.reduce((a, b) => a + b, 0);
    const average = sum / distances.length;


    return average;
	
	
	
	
	
	// const { width, height, color, depth} = frame;
	// const distances = [];

	// //classify
	// const isInk = (x, y) => {
	// 	const i =  y*width+ x ;

	// 	//ignore bkgrnd pixels 
	// 	if (depth[i] <= 0) return false;

	// 	return lumaAt(VideoColorSpace, i) < 0.5;
	// };


	// //scan every row
	// for (let y=0; y< height; y++) {
	// 	let previousStart = -1; 
	// 	let wasInk = false;

	// 	for (let x=0; x<width; x++) {
	// 		const ink = isInk(x, y);

	// 		// detect the begin
	// 		if (ink && !wasInk) {
	// 			if (previousStart !== -1) {
	// 				distances.push(x - previousStart);
	// 			}
	// 			previousStart = x;
		
	// 		}

	// 		wasInk = ink;
	// 	}
	// }

	// //scan every col
	// for (let x=0; x< height; x++) {
	// 	let previousStart = -1; 
	// 	let wasInk = false;

	// 	for (let y=0; y<height; y++) {
	// 		const ink = isInk(x, y);

	// 		// detect the begin
	// 		if (ink && !wasInk) {
	// 			if (previousStart !== -1) {
	// 				distances.push(y - previousStart);
	// 			}
	// 			previousStart = y;
		
	// 		}

	// 		wasInk = ink;
	// 	}
	// }

	// if (distances.length === 0) return NaN;

	// const total = distances.reduce((sum, distance) => sum + distance, 0);

	// return total / distances.length;
}
