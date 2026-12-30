<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
$origin=$_SERVER['HTTP_ORIGIN']??'';
if($origin==='https://buzdyganofgod.freehosting.dev'||preg_match('~^http://(?:127\.0\.0\.1|localhost):[0-9]{1,5}$~D',$origin)){
    header('Access-Control-Allow-Origin: '.$origin);
    header('Vary: Origin');
    header('Access-Control-Allow-Credentials: true');
}
function reply(array $payload,int $status=200):never {
    http_response_code($status);
    echo json_encode($payload,JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
if($_SERVER['REQUEST_METHOD']==='OPTIONS'){
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    http_response_code(204);
    exit;
}
if($_SERVER['REQUEST_METHOD']!=='POST')reply(['error'=>'Use POST.'],405);
try {
    $body=json_decode((string)($_POST['packet']??''),true,24,JSON_THROW_ON_ERROR);
} catch(Throwable $e){reply(['error'=>'Invalid request.'],400);}
$key=$body['key']??null;
$action=$body['action']??null;
if(!is_string($key)||!preg_match('/^[a-f0-9]{64}$/D',$key)||!in_array($action,['read','write'],true)){
    reply(['error'=>'Invalid workspace key or request.'],400);
}
$dir=__DIR__.'/food-handoff-storage';
if(!is_dir($dir)&&!@mkdir($dir,0700,true)&&!is_dir($dir))reply(['error'=>'Storage unavailable.'],503);
$file=$dir.'/'.hash('sha256',$key).'.php';
$initial=['revision'=>0,'records'=>[]];
if($action==='read'&&!is_file($file))reply($initial);
if($action==='write'){
    $revision=$body['revision']??null;
    $records=$body['records']??null;
    if(!is_int($revision)||$revision<0||!is_array($records)||!array_is_list($records)||count($records)>100)reply(['error'=>'Invalid handoff workspace.'],400);
}
$guard="<?php http_response_code(404); exit; ?>\n";
$fp=@fopen($file,$action==='write'?'c+':'r');
if(!$fp||!flock($fp,$action==='write'?LOCK_EX:LOCK_SH))reply(['error'=>'Workspace unavailable.'],503);
$raw=stream_get_contents($fp);
$saved=$raw===''?$initial:(str_starts_with($raw,$guard)?json_decode(substr($raw,strlen($guard)),true):null);
if(!is_array($saved)){fclose($fp);reply(['error'=>'Stored workspace could not be read.'],503);}
if($action==='read'){fclose($fp);reply($saved);}
if($saved['revision']!==$revision){fclose($fp);reply(['error'=>'Another device changed the log. Refresh and try again.'],409);}
$new=['revision'=>$revision+1,'records'=>$records];
$encoded=json_encode($new,JSON_INVALID_UTF8_SUBSTITUTE);
if(!$encoded||strlen($encoded)>120000){fclose($fp);reply(['error'=>'Workspace record limit reached.'],413);}
$payload=$guard.$encoded;
rewind($fp);
if(fwrite($fp,$payload)!==strlen($payload)||!ftruncate($fp,strlen($payload))||!fflush($fp)){
    fclose($fp);reply(['error'=>'The workspace could not be saved.'],503);
}
fclose($fp);
reply($new);