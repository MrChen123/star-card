set -eu
node capture-audio.cjs > capture-audio.log 2>&1 || { tail -20 capture-audio.log; exit 1; }
ffmpeg -v error -y -framerate 30 -i frames/%03d.png -i orbit.mp3 -filter_complex '[1:a]volume=0.31,afade=t=in:st=0:d=0.38,adelay=800:all=1,afade=t=out:st=5.65:d=0.70[a]' -map 0:v -map '[a]' -t 6.4 -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart new-preview.mp4
ffmpeg -v error -i new-preview.mp4 -f null -
ffprobe -v error -show_entries stream=codec_name,width,height,sample_rate,channels,nb_frames,r_frame_rate,duration -of compact new-preview.mp4
mv new-preview.mp4 '../outputs/星愿刮刮乐-动效预览.mp4'
tail -13 capture-audio.log
