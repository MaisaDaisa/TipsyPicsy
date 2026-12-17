# Wrecking Ball Camera

A browser camera experience that applies a value-driven double-vision effect, stages a wrecking-ball impact, captures a before-and-after photo pair, and displays a QR code.

## Experience flow

### 1. Landing screen

The first screen prompts the participant to show a peace sign. MediaPipe hand gesture recognition advances to the breathalyzer screen when it detects the gesture. Clicking anywhere on the screen also advances, as a fallback if gesture recognition is slow. The screen can also be activated with Enter or Space when focused.

### 2. Breathalyzer screen

The physical breathalyzer is not connected yet. Clicking the screen opens a temporary browser prompt for a value from **0 to 100**. Larger values make the live camera's double-vision effect stronger. The intended hardware input range is **1 to 90**; its integration and mapping to the visual effect remain future work.

### 3. Camera sequence and impact

After a value is entered, the live camera sequence begins. During the swing, MediaPipe's face detector chooses a detected face at random, follows the nearest face as it moves, and freezes the impact point when the impact starts. If no face is available, the animation uses a fallback point near the center of the frame.

The camera appears at full opacity with the five-second filter starting immediately. The effect reaches full strength with a fast 0.35-second ease-out ramp. The sensor-range label appears 0.5 seconds after the filter starts and disappears 0.5 seconds before it ends. The filter fades back to normal over its configured cooldown, then waits 0.5 seconds before “My turn” appears. The ball waits for that two-second cue to finish before swinging. It then shows the Eeny, Meeny, Miney, and “You” cues before the impact. A half-second pause follows the impact's “You” cue before the roast comments begin. The cracked frame holds for one second after the impact before the portrait sequence begins. The crack and debris are rendered on the live canvas at the selected impact point.

**Testing note:** Face selection has only been tried with one participant. Selection and tracking with multiple people still need to be tested.

### 4. Photo preview

The app captures a mirrored webcam image at the impact and a second image at the start of the cover-up sequence, then combines them with the photo-pair frame. The result screen shows the photo pair with restart and save buttons. Restart returns to the landing screen; save proceeds to the upload-status screen.

The photos currently come directly from the webcam stream. The live double-vision effect and crack are not baked into the captured images.

### 5. Save and QR code

Saving shows an animated “Getting your photos ready” status. The five-second wait and successful response are simulated; there is no backend upload yet. After the simulated acknowledgement, the browser generates a QR code for a temporary redirect URL. Completing the QR screen resets the experience.

**To do:** Replace the simulated acknowledgement with a backend upload and use the URL or session value returned by that service.

### Returning to the start

After 30 seconds without interaction outside the landing screen, the experience resets to the landing screen. The camera permission must be granted in the browser. Camera access requires a secure context, such as `localhost` or HTTPS.

## Development

Install dependencies and start the Vite development server:

```sh
npm install
npm run dev
```

Available checks:

```sh
npm run lint
npm run build
```
