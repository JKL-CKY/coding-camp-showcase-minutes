import os
import torch
import whisper
from pyannote.audio import Pipeline
from pydub import AudioSegment
from typing import List, Dict, Tuple

class AudioProcessor:
    def __init__(self, auth_token: str):
        self.auth_token = auth_token
        self._speaker_pipeline = None
        self._whisper_model = None
        self._device = "cuda" if torch.cuda.is_available() else "cpu"

    @property
    def speaker_pipeline(self):
        if self._speaker_pipeline is None:
            self._speaker_pipeline = Pipeline.from_pretrained(
                "pyannote/speaker-diarization-3.1",
                use_auth_token=self.auth_token
            )
        return self._speaker_pipeline

    @property
    def whisper_model(self):
        if self._whisper_model is None:
            self._whisper_model = whisper.load_model("base", device=self._device)
        return self._whisper_model

    def _convert_to_wav(self, input_path: str) -> str:
        if input_path.lower().endswith('.wav'):
            return input_path
        output_path = os.path.splitext(input_path)[0] + '.wav'
        audio = AudioSegment.from_file(input_path)
        audio.export(output_path, format='wav')
        return output_path

    def diarize_speakers(self, audio_path: str) -> List[Dict]:
        wav_path = self._convert_to_wav(audio_path)
        diarization = self.speaker_pipeline(wav_path)
        
        segments = []
        for segment, _, speaker in diarization.itertracks(yield_label=True):
            segments.append({
                'speaker': speaker,
                'start': segment.start,
                'end': segment.end,
                'duration': segment.end - segment.start
            })
        return segments

    def transcribe_audio(self, audio_path: str) -> Dict:
        wav_path = self._convert_to_wav(audio_path)
        result = self.whisper_model.transcribe(
            wav_path,
            word_timestamps=True,
            verbose=False
        )
        return {
            'text': result['text'],
            'segments': [
                {
                    'start': seg['start'],
                    'end': seg['end'],
                    'text': seg['text']
                }
                for seg in result['segments']
            ],
            'language': result.get('language', 'zh')
        }

    def align_transcript_with_speakers(
        self,
        transcript_segments: List[Dict],
        speaker_segments: List[Dict]
    ) -> List[Dict]:
        aligned = []
        for trans_seg in transcript_segments:
            mid_time = (trans_seg['start'] + trans_seg['end']) / 2
            speaker = self._find_speaker_at_time(mid_time, speaker_segments)
            aligned.append({
                'speaker': speaker,
                'start': trans_seg['start'],
                'end': trans_seg['end'],
                'text': trans_seg['text'].strip()
            })
        return aligned

    def _find_speaker_at_time(self, time: float, speaker_segments: List[Dict]) -> str:
        for seg in speaker_segments:
            if seg['start'] <= time <= seg['end']:
                return seg['speaker']
        return 'UNKNOWN'

    def process_audio(self, audio_path: str) -> Dict:
        speaker_segments = self.diarize_speakers(audio_path)
        transcript_result = self.transcribe_audio(audio_path)
        aligned = self.align_transcript_with_speakers(
            transcript_result['segments'],
            speaker_segments
        )
        
        full_text = '\n'.join([
            f"[{seg['speaker']}] {seg['text']}"
            for seg in aligned
        ])
        
        return {
            'transcript': full_text,
            'aligned_segments': aligned,
            'speaker_segments': speaker_segments,
            'language': transcript_result['language']
        }
