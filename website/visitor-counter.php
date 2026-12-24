<?php
// Anonymous aggregate counter. No IP addresses or visitor identifiers are stored.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
if ($_SERVER['REQUEST_METHOD'] !== 'POST' && $_SERVER['REQUEST_METHOD'] !== 'GET') { http_response_code(405); exit; }
if (isset($_SERVER['HTTP_ORIGIN']) && parse_url($_SERVER['HTTP_ORIGIN'], PHP_URL_HOST) !== explode(':', $_SERVER['HTTP_HOST'])[0]) { http_response_code(403); exit; }
$folder=__DIR__ . '/counter-storage';
if (!is_dir($folder) && !mkdir($folder,0700,true)) { http_response_code(503); echo json_encode(['error'=>'Counter storage unavailable']); exit; }
$file=fopen($folder . '/aggregate.json','c+');
if (!$file || !flock($file,LOCK_EX)) { http_response_code(503); echo json_encode(['error'=>'Counter busy']); exit; }
$stored=json_decode(stream_get_contents($file),true); $count=max(0,(int)($stored['visitors']??0));
if ($_SERVER['REQUEST_METHOD']==='POST' && !isset($_COOKIE['neural_lessons_visited'])) {
 $count++; ftruncate($file,0); rewind($file); fwrite($file,json_encode(['visitors'=>$count])); fflush($file);
 setcookie('neural_lessons_visited','1',['expires'=>time()+31536000,'path'=>rtrim(dirname($_SERVER['SCRIPT_NAME']),'/') . '/','secure'=>!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS']!=='off','httponly'=>true,'samesite'=>'Lax']);
}
flock($file,LOCK_UN); fclose($file); echo json_encode(['visitors'=>$count,'definition'=>'Browser visits, deduplicated by an anonymous first-party cookie for one year']);
?>