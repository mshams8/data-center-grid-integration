function result=protection(ms,kind,duration)
% Lab 41. Use protection(160,'low',160). Returns pu or Hz, MW, MW, percent.
assert(any(strcmp(kind,{'swell','low','high'})) && duration>=40 && duration<=320);
on=ms>=0 && ms<duration;
if strcmp(kind,'swell')
    command=80; signal=1+0.16*on+0.08*(ms>=duration && ms<duration+150);
else
    signal=60+on*(2*strcmp(kind,'high')-1); command=80+5*(signal-60);
end
share=1;
if ms>=100 && duration>=100
    share=0.5;
    if strcmp(kind,'swell')
        share=share+min(0.5,max(0,(ms-duration-250)/800));
    end
end
result=[signal 20+command 20+share*command 100*share];
end
