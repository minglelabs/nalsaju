# 연도 발음 점수: whisper 가 '이천이십칠년'과 '이천십칠년' 중 어느 쪽으로 더 듣는지 견준다. 0보다 크면 이천이십칠년 쪽.
#   python3 shorts/2d/yearscore.py "태어난 달로 보는, {} 행운 아이템." <mp3 ...>      ({} 자리에 연도가 들어간다)
# 0 근처나 음수면 다시 녹음해 점수가 가장 높은 것을 고르고, say.mjs 로 한 번 더 확인한다.
import sys, torch, whisper
torch.set_num_threads(4); m = whisper.load_model('small', device='cpu'); tk = whisper.tokenizer.get_tokenizer(True, language='ko', task='transcribe'); s = sys.argv[1]
def lp(e, t):
    p = list(tk.sot_sequence_including_notimestamps); y = tk.encode(' ' + t) + [tk.eot]; x = torch.tensor([p + y])
    with torch.no_grad(): L = torch.log_softmax(m.decoder(x[:, :-1], e)[0].float(), -1)
    return sum(L[len(p) - 1 + i, c].item() for i, c in enumerate(y))
for f in sys.argv[2:]:
    with torch.no_grad(): e = m.encoder(whisper.log_mel_spectrogram(whisper.pad_or_trim(whisper.load_audio(f)))[None])
    print(f.split('/')[-1], f"{lp(e, s.format('이천이십칠년')) - lp(e, s.format('이천십칠년')):+.2f}", flush=True)
