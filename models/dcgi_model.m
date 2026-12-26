function y = dcgi_model(lab,t,a,b,c)
% Use ms for labs 41–43 and 45, seconds for lab 44. Example dcgi_model(41,700,.4,400,400)
if lab==44
    e0=(c-10)/10;
    used=min(e0,max(0,min(t,a))*b/3240);
    gain=min(used,max(0,t-a)*.0025);
    p=b*(t>=0 && t<a && t*b/3240<e0)-10*(t>=a && gain<used);
    y=[100-p 100 c-10*(used-gain) p e0-used+gain];
    return
end
v=1;
if t>=0 && t<b, v=a; end
switch lab
case 41
    frac=[1 1];
    if t>=50 && a<.5 && b>=50
        wait=[100 100];
        if b>=300, wait(2)=c; end
        frac=.5+.5*min(1,max(0,(t-b-wait)/400));
    end
    y=[80*min(1.2*v,1)*frac+20*v^2 v 100*frac];
case 42
    p=80*min(1,v*c);
    E=500000-80000*(1-min(1,a*c))*max(0,min([b t 2]));
    y=[p+20 80 v p (80-p)*(t>=2) sqrt(2*E) (80-p)*(t>=0 && t<2)];
case 43
    y=[c*v^2 c*v v 100*v 100];
case 45
    q=4*(sqrt(.96)-v);
    i=hypot(.8,q);
    s=min(1,c/i);
    l=min(c,max(-c,q));
    p=100*v*[.8*s min(.8,sqrt(max(0,c*c-l*l)))];
    pd=p;
    if t>=b, atdip=dcgi_model(45,b-1e-6,a,b,c); pd=atdip(1:2); end
    df=.03*(80-pd)*(1-exp(-max(0,min(t,b))/.1e3))*exp(-max(0,t-b)/100);
    y=[p i q*s l df];
otherwise
    error('Choose lab 41 to 45');
end
end
