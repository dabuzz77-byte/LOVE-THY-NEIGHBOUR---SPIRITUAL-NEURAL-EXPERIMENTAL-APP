<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store');header('X-Content-Type-Options: nosniff');
function reply(array $v,int $status=200):never{http_response_code($status);echo json_encode($v,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE);exit;}
session_set_cookie_params(['httponly'=>true,'secure'=>!empty($_SERVER['HTTPS'])&&$_SERVER['HTTPS']!=='off','samesite'=>'Strict','path'=>'/']);
if(!session_start())reply(['error'=>'Visitor sessions unavailable'],503);
$now=time();if(!isset($_SESSION['public_engine'])||$now-$_SESSION['public_engine']['seen']>1800)$_SESSION['public_engine']=['token'=>bin2hex(random_bytes(32)),'sequence'=>0,'events'=>[],'seen'=>$now,'calls'=>[]];
$s=&$_SESSION['public_engine'];$s['seen']=$now;$method=$_SERVER['REQUEST_METHOD'];
if($method==='GET')reply(['mode'=>'separate-public-signal-engine','token'=>$s['token'],'sequence'=>$s['sequence'],'events'=>$s['events']]);
if($method!=='POST'){header('Allow: GET, POST');reply(['error'=>'Use GET or POST'],405);}
if(!hash_equals($s['token'],$_SERVER['HTTP_X_PUBLIC_TOKEN']??''))reply(['error'=>'Begin with a GET handshake in the same session'],403);
if(isset($_SERVER['HTTP_ORIGIN'])){$o=parse_url($_SERVER['HTTP_ORIGIN']);if(($o['host']??'')!==explode(':',$_SERVER['HTTP_HOST'])[0])reply(['error'=>'Origin mismatch'],403);}
$s['calls']=array_values(array_filter($s['calls'],fn($t)=>$now-$t<60));if(count($s['calls'])>=30)reply(['error'=>'Please wait before sending more input'],429);
if((int)($_SERVER['CONTENT_LENGTH']??0)>16000)reply(['error'=>'Input too large'],413);
$raw=file_get_contents('php://input',false,null,0,16001);if(strlen($raw)>16000)reply(['error'=>'Input too large'],413);
try{$p=json_decode($raw,true,16,JSON_THROW_ON_ERROR);}catch(Throwable $e){reply(['error'=>'Provide a JSON object'],400);}
if(!is_array($p)||!is_string($p['text']??null)||strlen($p['text'])>8192)reply(['error'=>'Provide text up to 8 KB'],400);
$sections=json_decode(file_get_contents(__DIR__.'/assets/public-engine-sections.json'),true);$ids=array_column($sections,'id');$targets=$p['targets']??'all';if($targets==='all')$targets=$ids;if(!is_array($targets)||!count($targets)||count($targets)>count($ids))reply(['error'=>'Invalid targets'],400);foreach($targets as $id)if(!is_string($id)||!in_array($id,$ids,true))reply(['error'=>'Invalid target section'],400);
$bytes=$p['text'];$counts=count_chars($bytes,1);$entropy=0.0;$bits='';$trits='';$len=strlen($bytes);foreach($counts as $count){$f=$count/max(1,$len);$entropy-=$f*log($f,2);}for($i=0;$i<$len;$i++){$n=ord($bytes[$i]);$bits.=str_pad(decbin($n),8,'0',STR_PAD_LEFT);$trits.=str_pad(base_convert((string)$n,10,3),6,'0',STR_PAD_LEFT);}
$event=['sequence'=>++$s['sequence'],'at'=>gmdate('c'),'source'=>'public-session','targets'=>array_values(array_unique($targets)),'text'=>$bytes,'result'=>['bytes'=>$len,'bits'=>$bits,'trits'=>$trits,'entropy'=>$entropy,'unique'=>count($counts)]];
$stored=$event;unset($stored['result']['bits'],$stored['result']['trits']);$s['events'][]=$stored;$s['events']=array_slice($s['events'],-32);$s['calls'][]=$now;reply($event);
