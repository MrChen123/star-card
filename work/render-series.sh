set -eu
node capture-series.cjs > capture-series.log 2>&1 || { tail -20 capture-series.log; exit 1; }
ffmpeg -v error -y -framerate 30 -i batch-frames/%03d.jpg -i orbit.mp3 -filter_complex '[1:a]volume=0.31,afade=t=in:st=0:d=0.38,adelay=800:all=1,afade=t=out:st=16:d=0.95[a]' -map 0:v -map '[a]' -t 17 -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart series-preview.mp4
ffmpeg -v error -i series-preview.mp4 -f null -
ffprobe -v error -show_entries stream=codec_name,width,height,sample_rate,channels,nb_frames,r_frame_rate,duration -of compact series-preview.mp4
mv series-preview.mp4 '../outputs/星愿刮刮乐-十连抽预览.mp4'
cat capture-series.log
