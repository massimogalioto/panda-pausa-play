import { useAudioPlayer } from "expo-audio";
import { useEffect } from "react";

/** Background jingle + child voice for the in-app panda (preview / simulation). */
export function usePandaAudio(playing: boolean) {
  const music = useAudioPlayer(require("../../assets/sounds/panda_music.wav"));
  const voice = useAudioPlayer(require("../../assets/sounds/panda_voice.mp3"));

  useEffect(() => {
    if (!playing) {
      music.pause();
      return;
    }
    music.loop = true;
    music.volume = 0.25;
    music.seekTo(0);
    music.play();
    const say = () => {
      voice.seekTo(0);
      voice.play();
    };
    const first = setTimeout(say, 500);
    const again = setInterval(say, 45000);
    return () => {
      clearTimeout(first);
      clearInterval(again);
      music.pause();
    };
  }, [playing, music, voice]);
}
