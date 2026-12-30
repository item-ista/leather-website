<?php
declare(strict_types=1);
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
date_default_timezone_set('UTC');

function respond(array $data, int $status = 200): never {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    exit;
}
function fail(string $message, int $status = 400): never { respond(['error' => $message], $status); }
$configFile = __DIR__ . '/config.local.php';
if (!is_file($configFile)) fail('Store API setup is incomplete. Configure the database connection.', 503);
$config = require $configFile;
session_name($config['session_name'] ?? 'prime_jackets_session');
ini_set('session.use_strict_mode','1');
ini_set('session.use_only_cookies','1');
session_set_cookie_params(['lifetime'=>0,'path'=>'/','secure'=>(!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS']!=='off'),'httponly'=>true,'samesite'=>'Lax']);
session_start();
$_SESSION['csrf'] ??= bin2hex(random_bytes(32));
try {
    $pdo = new PDO("mysql:host={$config['db_host']};port=".($config['db_port']??3306).";dbname={$config['db_name']};charset=utf8mb4", $config['db_user'], $config['db_password'], [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,PDO::ATTR_EMULATE_PREPARES=>false]);
    $pdo->exec("SET time_zone = '+00:00'");
} catch (Throwable $e) { error_log('Store database connection failed.'); fail('The store is temporarily unavailable.',503); }
$method = $_SERVER['REQUEST_METHOD'];
if (!in_array($method,['GET','POST','PUT','PATCH','DELETE'],true)) fail('Method not allowed.',405);
if ($method !== 'GET') {
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!is_string($token) || !hash_equals($_SESSION['csrf'], $token)) fail('Your session has expired. Refresh the page and try again.',419);
    if ((int)($_SERVER['CONTENT_LENGTH']??0)>131072) fail('Request too large.',413);
    if (isset($_SERVER['HTTP_ORIGIN'])) {
        $origin = parse_url($_SERVER['HTTP_ORIGIN']); $expected = parse_url($config['site_url']);
        if (strtolower($origin['host']??'') !== strtolower($expected['host']??'') || ($origin['scheme']??'') !== ($expected['scheme']??'') || ($origin['port']??null) !== ($expected['port']??null)) fail('Request origin not allowed.',403);
    }
}
$body=[];
if ($method!=='GET') { try { $body=json_decode(file_get_contents('php://input'),true,32,JSON_THROW_ON_ERROR); } catch (Throwable $e) { fail('Invalid JSON request.'); } if(!is_array($body))fail('Invalid request.'); }
function query(string $sql,array $values=[]): PDOStatement {global $pdo;$q=$pdo->prepare($sql);$q->execute($values);return $q;}
function textField(array $body,string $key,int $max=255,bool $required=true): string {$v=$body[$key]??'';if(!is_string($v))fail("Invalid $key.");$v=trim($v);if(($required&&$v==='')||mb_strlen($v)>$max)fail("Please provide a valid $key.");return $v;}
function emailField(array $body): string {$v=strtolower(textField($body,'email',190));if(!filter_var($v,FILTER_VALIDATE_EMAIL))fail('Please enter a valid email address.');return $v;}
function passwordField(array $body): string {$v=$body['password']??null;if(!is_string($v)||$v===''||strlen($v)>72)fail('Please enter a password of no more than 72 bytes.');return $v;}
function publicUser(array $u): array {return ['id'=>(int)$u['id'],'name'=>$u['name'],'email'=>$u['email'],'role'=>$u['role']];}
function currentUser(bool $required=false,bool $admin=false): ?array {$id=$_SESSION['user_id']??null;$u=$id?query('SELECT id,name,email,role,session_version FROM users WHERE id=?',[$id])->fetch():false;if($u&&(int)$u['session_version']!==(int)($_SESSION['session_version']??0)){unset($_SESSION['user_id']);$u=false;}if(!$u&&$required)fail('Please sign in to continue.',401);if($admin&&(!$u||$u['role']!=='admin'))fail('Administrator access required.',403);return $u?publicUser($u):null;}
function rateLimit(string $scope,int $limit=10,int $seconds=900): void {
    $ip=$_SERVER['REMOTE_ADDR']??'unknown';$key=hash('sha256',$scope.'|'.$ip);
    query('INSERT INTO rate_limits (bucket,attempts,window_started) VALUES (?,1,UTC_TIMESTAMP()) ON DUPLICATE KEY UPDATE attempts=IF(window_started < DATE_SUB(UTC_TIMESTAMP(),INTERVAL '.(int)$seconds.' SECOND),1,attempts+1),window_started=IF(window_started < DATE_SUB(UTC_TIMESTAMP(),INTERVAL '.(int)$seconds.' SECOND),UTC_TIMESTAMP(),window_started)',[$key]);
    if((int)query('SELECT attempts FROM rate_limits WHERE bucket=?',[$key])->fetchColumn()>$limit)fail('Too many requests. Please try again later.',429);
    if(random_int(1,100)===1)query('DELETE FROM rate_limits WHERE window_started < DATE_SUB(UTC_TIMESTAMP(),INTERVAL 2 DAY)');
}
function audit(string $action,int $id): void {query('INSERT INTO admin_audit_log (user_id,action,resource_id) VALUES (?,?,?)',[$_SESSION['user_id'],$action,$id]);}
function productData(array $p): array {return ['id'=>(int)$p['id'],'slug'=>$p['slug'],'name'=>$p['name'],'price'=>(float)$p['price'],'originalPrice'=>(float)$p['original_price'],'image'=>$p['image'],'images'=>json_decode($p['images_json'],true)?:[],'categories'=>empty($p['category_slugs'])?[]:explode(',',$p['category_slugs']),'description'=>$p['description']??'','fullDescription'=>$p['full_description']??'','specifications'=>json_decode($p['specifications_json'],true)?:[],'sizes'=>json_decode($p['sizes_json'],true)?:[],'gender'=>$p['gender'],'color'=>$p['color'],'material'=>$p['material'],'rating'=>(float)$p['rating'],'reviewCount'=>(int)$p['reference_review_count'],'stock'=>(int)$p['stock'],'active'=>(bool)$p['active']];}
function orderData(array $o,bool $details=true): array {
    $result=['id'=>(int)$o['id'],'number'=>$o['order_number'],'email'=>$o['email'],'name'=>$o['customer_name'],'status'=>$o['status'],'paymentStatus'=>$o['payment_status'],'paymentMethod'=>$o['payment_method'],'subtotal'=>(float)$o['subtotal'],'discount'=>(float)$o['discount'],'total'=>(float)$o['total'],'createdAt'=>$o['created_at'].'Z','trackingNumber'=>$o['tracking_number'],'carrier'=>$o['carrier']];
    if($details){$result['billing']=json_decode($o['billing_json'],true);$result['shipping']=json_decode($o['shipping_json'],true);$result['phone']=$o['phone'];$result['notes']=$o['notes'];$result['items']=array_map(fn($i)=>['id'=>(int)$i['id'],'name'=>$i['product_name'],'image'=>$i['product_image'],'size'=>$i['size'],'quantity'=>(int)$i['quantity'],'price'=>(float)$i['unit_price'],'total'=>(float)$i['line_total'],'measurements'=>$i['measurements']],query('SELECT * FROM order_items WHERE order_id=?',[$o['id']])->fetchAll());}
    return $result;
}
