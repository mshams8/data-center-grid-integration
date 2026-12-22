const opt=document.getElementById('optReturn');
 function disabled(){opt.disabled=true;document.getElementById('optStatus').textContent=' This browser has disabled storage.'}
 try{opt.checked=localStorage.getItem('dcgi:allow-return-count')==='yes'}catch{disabled()}
 opt.onchange=()=>{try{if(opt.checked)localStorage.setItem('dcgi:allow-return-count','yes');else{localStorage.removeItem('dcgi:allow-return-count');localStorage.removeItem('dcgi:previous-day')}}catch{disabled()}}