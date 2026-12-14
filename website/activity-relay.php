<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store');header('X-Content-Type-Options: nosniff');
function answer(array $v,int $s=200):never{http_response_code($s);echo json_encode($v,JSON_INVALID_UTF8_SUBSTITUTE);exit;}
$dir=__DIR__.'/activity-storage';if(!is_dir($dir)&&!mkdir($dir,0700,true))answer(['error'=>'Activity storage unavailable'],503);
$method=$_SERVER['REQUEST_METHOD'];$now=time();
if($method==='GET'){
 $id=$_GET['channel']??'owner';if(!preg_match('/^(owner|[a-f0-9]{24})$/D',$id))answer(['error'=>'Invalid channel'],400);
 $path=$dir.'/'.$id.'.json';$r=is_file($path)?json_decode(file_get_contents($path),true):null;
 if(!$r)answer(['source'=>$id==='owner'?'shared-owner':'paired-app','online'=>false,'snapshot'=>null,'status'=>'Waiting for app connection']);
 if($id!=='owner'&&!hash_equals($r['view_hash'],hash('sha256',$_GET['key']??'')))answer(['error'=>'Pair this browser with your app'],403);
 $age=$now-($r['received']??0);answer(['source'=>$id==='owner'?'shared-owner':'paired-app','online'=>isset($r['snapshot'])&&$age<20,'age_seconds'=>isset($r['snapshot'])?$age:null,'snapshot'=>$r['snapshot']??null,'status'=>isset($r['snapshot'])?($age<20?'Live app activity':'App disconnected · last received snapshot'):'Waiting for app connection']);
}
if($method!=='POST')answer(['error'=>'Use GET or POST'],405);
if((int)($_SERVER['CONTENT_LENGTH']??0)>220000)answer(['error'=>'Activity packet too large'],413);
try{$p=json_decode(file_get_contents('php://input',false,null,0,220001),true,20,JSON_THROW_ON_ERROR);}catch(Throwable $e){answer(['error'=>'JSON required'],400);}
if(!is_array($p))answer(['error'=>'JSON object required'],400);
if(($p['action']??'')==='pair'){
 $origin=parse_url($_SERVER['HTTP_ORIGIN']??'',PHP_URL_HOST);if($origin!==explode(':',$_SERVER['HTTP_HOST'])[0])answer(['error'=>'Open pairing on this website'],403);
 session_start();if($now-($_SESSION['paired_at']??0)<30)answer(['error'=>'Please wait before creating another connection'],429);$_SESSION['paired_at']=$now;session_write_close();
 $files=glob($dir.'/*.json');foreach($files as $f)if(basename($f)!=='owner.json'&&filemtime($f)<$now-86400)unlink($f);
 if(count(glob($dir.'/*.json'))>500)answer(['error'=>'Pairing capacity reached; try later'],503);
 $id=bin2hex(random_bytes(12));$pub=bin2hex(random_bytes(32));$view=bin2hex(random_bytes(32));$r=['publish_hash'=>hash('sha256',$pub),'view_hash'=>hash('sha256',$view),'received'=>0];
 if(file_put_contents($dir.'/'.$id.'.json',json_encode($r),LOCK_EX)===false)answer(['error'=>'Cannot save pairing'],503);
 answer(['channel'=>$id,'publish_key'=>$pub,'view_key'=>$view]);
}
if(($p['action']??'')!=='publish')answer(['error'=>'Unknown action'],400);
$id=$p['channel']??'';if(!is_string($id)||!preg_match('/^(owner|[a-f0-9]{24})$/D',$id))answer(['error'=>'Invalid channel'],400);
$path=$dir.'/'.$id.'.json';$lock=fopen($dir.'/'.$id.'.lock','c');if(!$lock||!flock($lock,LOCK_EX))answer(['error'=>'Busy'],503);
$r=is_file($path)?json_decode(file_get_contents($path),true):null;
if(!$r||!is_string($p['key']??null)||!hash_equals($r['publish_hash'],hash('sha256',$p['key'])))answer(['error'=>'Invalid connection key'],403);
if($now-($r['received']??0)<2)answer(['error'=>'Updates are limited to one every two seconds'],429);
$s=$p['snapshot']??null;if(!is_array($s))answer(['error'=>'Snapshot required'],400);
function n($v){return is_numeric($v)&&!is_bool($v)?max(0,min(1e15,(float)$v)):0;}
$clean=['captured'=>$now,'stages'=>[],'backbone'=>[],'bus'=>['sequence'=>n($s['bus']['sequence']??0)],'environment'=>[],'learning'=>['characters_seen'=>n($s['learning']['characters_seen']??0)]];
foreach(['recursive_sequence','recursive_manifest_sequence','expression_sequence','workbench_events','training_sequence','bit_command_operations','process_grid_sequence','vector_grid_sequence','native_matrix_sequence','potential_sphere_sequence','reasoning_events','tesseract_sequence','omni_cube_sequence','sequence'] as $k)$clean['backbone'][$k]=n($s['backbone'][$k]??0);
foreach(['weather_sequence','router_sequence','rail_sequence'] as $k)$clean['environment'][$k]=n($s['environment'][$k]??0);
foreach(['process_grid_sequence'=>'ASCII processing','native_matrix_sequence'=>'Native matrix','potential_sphere_sequence'=>'Potential sphere','tesseract_sequence'=>'Tesseracts','omni_cube_sequence'=>'Omni cube','recursive_sequence'=>'Recursive cores'] as $k=>$label)$clean['stages'][]=['name'=>$label,'status'=>$clean['backbone'][$k].' recorded'];
$v=$s['visual']??null;
if(is_array($v)&&is_string($v['image']??null)&&strlen($v['image'])<=180000&&preg_match('/^data:image\/jpeg;base64,([A-Za-z0-9+\/=]+)$/D',$v['image'],$match)){
 $bytes=base64_decode($match[1],true);$info=$bytes!==false?@getimagesizefromstring($bytes):false;
 if($info&&$info[2]===IMAGETYPE_JPEG&&$info[0]<=1440&&$info[1]<=1000)$clean['visual']=['image'=>$v['image'],'width'=>$info[0],'height'=>$info[1],'captured'=>$now];
}
$r['snapshot']=$clean;$r['received']=$now;if(file_put_contents($path,json_encode($r),LOCK_EX)===false)answer(['error'=>'Cannot save update'],503);flock($lock,LOCK_UN);fclose($lock);answer(['ok'=>true,'received'=>$now]);
