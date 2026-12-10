import type { ColorValue } from "react-native";
import Svg, { Path } from "react-native-svg";
import { withUniwind } from "uniwind";

const ThemedPath = withUniwind(Path);

export function T3Wordmark(props: {
  readonly height: number;
  readonly color?: ColorValue;
  readonly colorClassName?: string;
}) {
  // duet3 is an unofficial fork, so this draws its own "d3" mark, not the T3 wordmark.
  const aspectRatio = 121.9 / 76.5;
  return (
    <Svg
      accessibilityLabel="duet3"
      height={props.height}
      width={props.height * aspectRatio}
      viewBox="4.05 -75.5 121.9 76.5"
    >
      <ThemedPath
        d="M26.85 0.95C35.95 0.95 40.6 -4.45 42.65 -8.95H43.4V0H58.15V-74.5H43.15V-46.5H42.65C40.65 -50.95 36.25 -56.6 26.75 -56.6C14.35 -56.6 4.05 -46.95 4.05 -27.85C4.05 -9.25 13.95 0.95 26.85 0.95ZM31.45 -11.1C23.65 -11.1 19.45 -18.05 19.45 -27.9C19.45 -37.7 23.55 -44.6 31.45 -44.6C39.15 -44.6 43.45 -38.05 43.45 -27.9C43.45 -17.8 39.1 -11.1 31.45 -11.1ZM97.5 1C114.1 1 125.95 -8.15 125.95 -20.85C125.95 -30.1 120.15 -36.75 109.3 -38.2V-38.75C117.55 -40.35 123.25 -46.25 123.25 -54.6C123.25 -66.25 113.05 -75.5 97.75 -75.5C82.6 -75.5 71.15 -66.6 70.95 -53.85H85.65C85.8 -59.65 91.15 -63.3 97.65 -63.3C104.1 -63.3 108.45 -59.4 108.45 -53.65C108.45 -47.7 103.4 -43.65 96.15 -43.65H89.25V-32.3H96.15C104.8 -32.3 110.05 -28 110.05 -21.85C110.05 -15.8 104.9 -11.65 97.55 -11.65C90.5 -11.65 85.1 -15.3 84.85 -20.9H69.5C69.7 -7.95 81.3 1 97.5 1Z"
        color={props.color}
        colorClassName={props.colorClassName}
        fill="currentColor"
      />
    </Svg>
  );
}
