<?php
declare(strict_types=1);
require __DIR__.'/bootstrap.php';
$route=trim((string)($_GET['route']??'session'),'/');
try {
    if ($route==='session' && $method==='GET') respond(['csrf'=>$_SESSION['csrf'],'user'=>currentUser(),'currency'=>'USD']);
    if ($route==='catalog' && $method==='GET') {
        $rows=query('SELECT p.*,GROUP_CONCAT(c.slug ORDER BY c.id) category_slugs FROM products p LEFT JOIN product_categories pc ON pc.product_id=p.id LEFT JOIN categories c ON c.id=pc.category_id WHERE p.active=1 GROUP BY p.id ORDER BY p.id')->fetchAll();
        respond(['products'=>array_map('productData',$rows)]);
    }
    if ($route==='register' && $method==='POST') {
        rateLimit('register',5);$name=textField($body,'name',80);$email=emailField($body);$password=passwordField($body);
        if(mb_strlen($password)<8)fail('Please use a password with at least 8 characters.');
        if(query('SELECT id FROM users WHERE email=?',[$email])->fetch())fail('An account already exists with this email address.',409);
        query('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)',[$name,$email,password_hash($password,PASSWORD_DEFAULT)]);
        session_regenerate_id(true);$_SESSION['user_id']=(int)$pdo->lastInsertId();$_SESSION['session_version']=0;respond(['user'=>currentUser(),'csrf'=>$_SESSION['csrf']],201);
    }
    if ($route==='login' && $method==='POST') {
        rateLimit('login',10);$login=textField($body,'login',190);$password=passwordField($body);
        // Prefer the unique email login; usernames are accepted only when unambiguous.
        $user=query('SELECT * FROM users WHERE email=?',[$login])->fetch();
        if(!$user){$users=query('SELECT * FROM users WHERE name=? LIMIT 2',[$login])->fetchAll();$user=count($users)===1?$users[0]:null;}
        $valid=password_verify($password,$user['password_hash']??'$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.');
        if(!$user||!$valid)fail('The username/email or password is incorrect.',401);
        if(password_needs_rehash($user['password_hash'],PASSWORD_DEFAULT))query('UPDATE users SET password_hash=? WHERE id=?',[password_hash($password,PASSWORD_DEFAULT),$user['id']]);
        session_regenerate_id(true);$_SESSION['user_id']=(int)$user['id'];$_SESSION['session_version']=(int)$user['session_version'];respond(['user'=>publicUser($user),'csrf'=>$_SESSION['csrf']]);
    }
    if ($route==='logout' && $method==='POST') {unset($_SESSION['user_id']);session_regenerate_id(true);respond(['message'=>'Signed out.']);}
    if ($route==='forgot-password' && $method==='POST') {
        rateLimit('forgot-password',4);$email=emailField($body);
        if(empty($config['mail_enabled'])||!filter_var($config['mail_from']??'',FILTER_VALIDATE_EMAIL))fail('Password reset email is not configured. Please contact the store administrator.',503);
        $user=query('SELECT id FROM users WHERE email=?',[$email])->fetch();
        if($user){$token=bin2hex(random_bytes(32));query('DELETE FROM password_resets WHERE user_id=?',[$user['id']]);query('INSERT INTO password_resets (user_id,token_hash,expires_at) VALUES (?,?,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 30 MINUTE))',[$user['id'],hash('sha256',$token)]);$url=rtrim($config['site_url'],'/').'/my-account/reset-password?token='.urlencode($token);$sent=mail($email,'Reset your Prime Jackets password',"Use this link to reset your password within 30 minutes:\n\n$url\n\nIf you did not request a reset, you can ignore this email.",'From: '.$config['mail_from']."\r\nContent-Type: text/plain; charset=UTF-8");if(!$sent){error_log('Password reset email delivery failed.');fail('Email could not be sent. Please contact customer support.',503);}}
        respond(['message'=>'If an account matches this email, a password reset link has been sent.']);
    }
    if ($route==='reset-password' && $method==='POST') {
        rateLimit('reset-password',8);$token=textField($body,'token',128);$password=passwordField($body);if(mb_strlen($password)<8)fail('Please use at least 8 characters.');
        $pdo->beginTransaction();$reset=query('SELECT * FROM password_resets WHERE token_hash=? AND expires_at>UTC_TIMESTAMP() FOR UPDATE',[hash('sha256',$token)])->fetch();if(!$reset){$pdo->rollBack();fail('This reset link is invalid or has expired.');}
        query('UPDATE users SET password_hash=?,session_version=session_version+1 WHERE id=?',[password_hash($password,PASSWORD_DEFAULT),$reset['user_id']]);query('DELETE FROM password_resets WHERE user_id=?',[$reset['user_id']]);$pdo->commit();respond(['message'=>'Password updated. You can now sign in with your new password.']);
    }
    if($route==='account/details'){
        $user=currentUser(true);if($method==='GET')respond(['user'=>$user]);
        if($method==='PUT'){$name=textField($body,'name',80);$email=emailField($body);if(query('SELECT id FROM users WHERE email=? AND id<>?',[$email,$user['id']])->fetch())fail('This email address is already in use.',409);query('UPDATE users SET name=?,email=? WHERE id=?',[$name,$email,$user['id']]);respond(['user'=>currentUser()]);}
    }
    if($route==='account/addresses'){
        $user=currentUser(true);if($method==='GET'){$json=query('SELECT address_json FROM users WHERE id=?',[$user['id']])->fetchColumn();respond(['address'=>$json?json_decode($json,true):null]);}
        if($method==='PUT'){$address=[];foreach(['name','address','city','state','postcode','country','phone']as$key)$address[$key]=textField($body,$key,255);query('UPDATE users SET address_json=? WHERE id=?',[json_encode($address),$user['id']]);respond(['message'=>'Address saved.']);}
    }
    if($route==='account/orders' && $method==='GET'){$u=currentUser(true);respond(['orders'=>array_map(fn($o)=>orderData($o),query('SELECT * FROM orders WHERE user_id=? ORDER BY id DESC LIMIT 200',[$u['id']])->fetchAll())]);}
    if($route==='orders' && $method==='POST'){
        rateLimit('orders',12);$user=currentUser();$email=emailField($body);
        if(($body['terms']??'')!=='accepted')fail('Please accept the terms and conditions.');
        if(($body['paymentMethod']??'')!=='bank_transfer')fail('This payment method is not available.');
        $key=textField($body,'idempotencyKey',100);$key=hash('sha256',session_id().'|'.$key);
        $existing=query('SELECT * FROM orders WHERE idempotency_key=?',[$key])->fetch();if($existing)respond(['order'=>orderData($existing)]);
        $billing=[];foreach(['firstName','lastName','country','address','city','state','postcode','phone']as$field)$billing[$field]=textField($body,$field,$field==='phone'?40:(in_array($field,['firstName','lastName'],true)?80:190));
        foreach(['company','apartment']as$field)$billing[$field]=textField($body,$field,190,false);
        $shipping=$billing;if(!empty($body['differentShipping'])){foreach(['firstName','lastName','country','address','city','state','postcode']as$field)$shipping[$field]=textField($body,'shipping_'.$field,190);foreach(['company','apartment']as$field)$shipping[$field]=textField($body,'shipping_'.$field,190,false);}
        $items=$body['items']??[];if(!is_array($items)||!count($items)||count($items)>60)fail('Please provide a valid cart.');
        usort($items,fn($a,$b)=>(int)($a['productId']??0)<=>(int)($b['productId']??0));
        $lines=[];$subtotalCents=0;$pdo->beginTransaction();
        foreach($items as$item){if(!is_array($item))throw new InvalidArgumentException('Invalid cart item.');$id=filter_var($item['productId']??null,FILTER_VALIDATE_INT);$quantity=filter_var($item['quantity']??null,FILTER_VALIDATE_INT);if(!$id||!$quantity||$quantity<1||$quantity>30)throw new InvalidArgumentException('Please provide a valid product quantity.');$p=query('SELECT * FROM products WHERE id=? AND active=1 FOR UPDATE',[$id])->fetch();if(!$p)throw new InvalidArgumentException('A product in your cart is no longer available.');$size=textField($item,'size',50);if(!in_array($size,json_decode($p['sizes_json'],true)?:[],true))throw new InvalidArgumentException('Please select a valid product size.');if((int)$p['stock']<$quantity)throw new InvalidArgumentException('Not enough stock for '.$p['name'].'.');$measurements=textField($item,'measurements',2000,false);if($size==='Custom Size'&&$measurements==='')throw new InvalidArgumentException('Custom size measurements are required.');$unit=(int)round((float)$p['price']*100)+($size==='Custom Size'?2000:0);$line=$unit*$quantity;$subtotalCents+=$line;$lines[]=['product'=>$p,'size'=>$size,'quantity'=>$quantity,'measurements'=>$measurements,'unit'=>$unit/100,'total'=>$line/100];query('UPDATE products SET stock=stock-? WHERE id=?',[$quantity,$id]);}
        $discountCents=0;$coupon=strtoupper(textField($body,'coupon',40,false));
        if($coupon!==''){$c=query('SELECT * FROM coupons WHERE code=? AND active=1 AND (expires_at IS NULL OR expires_at>UTC_TIMESTAMP())',[$coupon])->fetch();if(!$c||$subtotalCents<=(int)round((float)$c['minimum_subtotal']*100))throw new InvalidArgumentException('This coupon is invalid or the order minimum has not been met.');$discountCents=min($subtotalCents,(int)round((float)$c['amount']*100));}
        $number='PJ-'.gmdate('ymd').'-'.strtoupper(bin2hex(random_bytes(3)));$notes=textField($body,'notes',5000,false);
        query('INSERT INTO orders (order_number,idempotency_key,user_id,email,customer_name,phone,billing_json,shipping_json,notes,subtotal,discount,total,coupon_code) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)',[$number,$key,$user['id']??null,$email,$billing['firstName'].' '.$billing['lastName'],$billing['phone'],json_encode($billing),json_encode($shipping),$notes,$subtotalCents/100,$discountCents/100,($subtotalCents-$discountCents)/100,$coupon?:null]);$orderId=(int)$pdo->lastInsertId();
        foreach($lines as$l)query('INSERT INTO order_items (order_id,product_id,product_name,product_image,size,material,measurements,quantity,unit_price,line_total) VALUES (?,?,?,?,?,?,?,?,?,?)',[$orderId,$l['product']['id'],$l['product']['name'],$l['product']['image'],$l['size'],$l['product']['material'],$l['measurements'],$l['quantity'],$l['unit'],$l['total']]);
        $pdo->commit();respond(['order'=>orderData(query('SELECT * FROM orders WHERE id=?',[$orderId])->fetch())],201);
    }
    if($route==='track' && $method==='POST'){rateLimit('tracking',15);$number=textField($body,'number',40);$email=emailField($body);$o=query('SELECT order_number,status,created_at,tracking_number,carrier FROM orders WHERE order_number=? AND email=?',[$number,$email])->fetch();if(!$o)fail('No order matches that order number and billing email.',404);respond(['order'=>['number'=>$o['order_number'],'status'=>$o['status'],'createdAt'=>$o['created_at'].'Z','trackingNumber'=>$o['tracking_number'],'carrier'=>$o['carrier']]]);}
    if($route==='contact' && $method==='POST'){rateLimit('contact',6);$name=textField($body,'name',100);$email=emailField($body);$phone=textField($body,'phone',40,false);$subject=textField($body,'subject',255);$message=textField($body,'message',8000);$type=($body['type']??'')==='callback'?'callback':'contact';if($type==='callback'&&$phone==='')fail('Please enter your phone number.');query('INSERT INTO contact_messages (type,name,email,phone,subject,message) VALUES (?,?,?,?,?,?)',[$type,$name,$email,$phone,$subject,$message]);respond(['message'=>'Your message has been received.'],201);}
    if(preg_match('#^reviews/(\d+)$#',$route,$match) && $method==='GET')respond(['reviews'=>query("SELECT id,name,rating,review,created_at FROM reviews WHERE product_id=? AND status='approved' ORDER BY id DESC LIMIT 100",[(int)$match[1]])->fetchAll()]);
    if($route==='reviews' && $method==='POST'){rateLimit('reviews',5);$user=currentUser();$id=(int)($body['productId']??0);$rating=(int)($body['rating']??0);$name=textField($body,'name',100);$email=emailField($body);$review=textField($body,'review',8000);if($rating<1||$rating>5||mb_strlen($review)<10)fail('Please provide a rating and a review of at least 10 characters.');if(!query('SELECT id FROM products WHERE id=? AND active=1',[$id])->fetch())fail('Product not found.',404);query('INSERT INTO reviews (product_id,user_id,name,email,rating,review) VALUES (?,?,?,?,?,?)',[$id,$user['id']??null,$name,$email,$rating,$review]);respond(['message'=>'Review submitted for moderation.'],201);}
    if(str_starts_with($route,'admin/')){
        currentUser(true,true);
        if($route==='admin/dashboard' && $method==='GET'){
            $summary=query("SELECT COUNT(*) orders,COALESCE(SUM(CASE WHEN payment_status='paid' AND status<>'cancelled' THEN total ELSE 0 END),0) revenue,COALESCE(SUM(status IN ('pending','on_hold')),0) pending FROM orders")->fetch();
            $summary['products']=(int)query('SELECT COUNT(*) FROM products WHERE active=1')->fetchColumn();$summary['customers']=(int)query("SELECT COUNT(*) FROM users WHERE role='customer'")->fetchColumn();$summary['messages']=(int)query("SELECT COUNT(*) FROM contact_messages WHERE status='new'")->fetchColumn();
            respond(['summary'=>$summary,'orders'=>array_map(fn($o)=>orderData($o,false),query('SELECT * FROM orders ORDER BY id DESC LIMIT 8')->fetchAll())]);
        }
        if($route==='admin/products' && $method==='GET')respond(['products'=>array_map('productData',query('SELECT p.*,GROUP_CONCAT(c.slug ORDER BY c.id) category_slugs FROM products p LEFT JOIN product_categories pc ON pc.product_id=p.id LEFT JOIN categories c ON c.id=pc.category_id GROUP BY p.id ORDER BY p.id DESC')->fetchAll())]);
        if($route==='admin/products' && in_array($method,['POST','PUT'],true)){
            $id=(int)($body['id']??0);$name=textField($body,'name',255);$slug=textField($body,'slug',190);if(!preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/',$slug))fail('Please use a lowercase URL slug with hyphens.');$price=filter_var($body['price']??null,FILTER_VALIDATE_FLOAT);$original=filter_var($body['originalPrice']??null,FILTER_VALIDATE_FLOAT);$stock=filter_var($body['stock']??null,FILTER_VALIDATE_INT);if($price===false||$price<0||$price>99999999||$original===false||$original<0||$stock===false||$stock<0||$stock>1000000)fail('Please provide valid prices and stock.');
            $image=textField($body,'image',1024);if(!str_starts_with($image,'/images/')&&!preg_match('#^https://#',$image))fail('Use a local /images/ path or an HTTPS image URL.');
            $images=$body['images']??[$image];$sizes=$body['sizes']??['XS','S','M','L','XL','2XL','3XL','4XL','Custom Size'];$specs=$body['specifications']??[];foreach([$images,$sizes,$specs]as$arr){if(!is_array($arr)||count($arr)>100)fail('Invalid product options.');foreach($arr as$v)if(!is_string($v)||mb_strlen($v)>2048)fail('Invalid product option.');}if(!count($sizes))fail('At least one size is required.');
            $values=[$slug,$name,$price,$original,$image,json_encode($images),textField($body,'description',10000,false),textField($body,'fullDescription',50000,false),json_encode($specs),json_encode($sizes),textField($body,'gender',20),textField($body,'color',30),textField($body,'material',80),$stock,!empty($body['active'])?1:0];
            $pdo->beginTransaction();if($id){query('UPDATE products SET slug=?,name=?,price=?,original_price=?,image=?,images_json=?,description=?,full_description=?,specifications_json=?,sizes_json=?,gender=?,color=?,material=?,stock=?,active=? WHERE id=?',[...$values,$id]);}else{query('INSERT INTO products (slug,name,price,original_price,image,images_json,description,full_description,specifications_json,sizes_json,gender,color,material,stock,active) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',$values);$id=(int)$pdo->lastInsertId();}
            $cats=$body['categories']??[];if(!is_array($cats)||count($cats)>50)throw new InvalidArgumentException('Invalid categories.');query('DELETE FROM product_categories WHERE product_id=?',[$id]);foreach($cats as$cat){$cid=query('SELECT id FROM categories WHERE slug=?',[(string)$cat])->fetchColumn();if($cid)query('INSERT IGNORE INTO product_categories (product_id,category_id) VALUES (?,?)',[$id,$cid]);}audit('product.saved',$id);$pdo->commit();respond(['message'=>'Product saved.','id'=>$id]);
        }
        if($route==='admin/orders' && $method==='GET')respond(['orders'=>array_map(fn($o)=>orderData($o),query('SELECT * FROM orders ORDER BY id DESC LIMIT 500')->fetchAll())]);
        if($route==='admin/orders' && $method==='PATCH'){
            $id=(int)($body['id']??0);$status=textField($body,'status',30);$payment=textField($body,'paymentStatus',20);if(!in_array($status,['pending','on_hold','processing','shipped','completed','cancelled'],true)||!in_array($payment,['unpaid','paid','refunded'],true))fail('Invalid order status.');$tracking=textField($body,'trackingNumber',190,false);$carrier=textField($body,'carrier',100,false);
            $pdo->beginTransaction();$old=query('SELECT * FROM orders WHERE id=? FOR UPDATE',[$id])->fetch();if(!$old){$pdo->rollBack();fail('Order not found.',404);}if($old['status']==='cancelled'&&$status!=='cancelled'){throw new InvalidArgumentException('A cancelled order cannot be reopened. Create a new order instead.');}if($status==='cancelled'&&$old['status']!=='cancelled'){foreach(query('SELECT product_id,quantity FROM order_items WHERE order_id=? ORDER BY product_id',[$id])->fetchAll()as$item){if($item['product_id'])query('UPDATE products SET stock=stock+? WHERE id=?',[$item['quantity'],$item['product_id']]);}}
            query('UPDATE orders SET status=?,payment_status=?,tracking_number=?,carrier=? WHERE id=?',[$status,$payment,$tracking,$carrier,$id]);audit('order.updated',$id);$pdo->commit();respond(['message'=>'Order updated.']);
        }
        if($route==='admin/customers' && $method==='GET')respond(['customers'=>query("SELECT u.id,u.name,u.email,u.created_at createdAt,COUNT(o.id) orders,COALESCE(SUM(CASE WHEN o.payment_status='paid' AND o.status<>'cancelled' THEN o.total ELSE 0 END),0) spent FROM users u LEFT JOIN orders o ON o.user_id=u.id WHERE u.role='customer' GROUP BY u.id ORDER BY u.id DESC LIMIT 1000")->fetchAll()]);
        if($route==='admin/messages' && $method==='GET')respond(['messages'=>query('SELECT * FROM contact_messages ORDER BY id DESC LIMIT 500')->fetchAll()]);
        if($route==='admin/messages' && $method==='PATCH'){$id=(int)($body['id']??0);$status=textField($body,'status',20);if(!in_array($status,['new','read','resolved'],true))fail('Invalid status.');query('UPDATE contact_messages SET status=? WHERE id=?',[$status,$id]);audit('message.updated',$id);respond(['message'=>'Message updated.']);}
        if($route==='admin/reviews' && $method==='GET')respond(['reviews'=>query('SELECT r.*,p.name productName FROM reviews r JOIN products p ON p.id=r.product_id ORDER BY r.id DESC LIMIT 500')->fetchAll()]);
        if($route==='admin/reviews' && $method==='PATCH'){$id=(int)($body['id']??0);$status=textField($body,'status',20);if(!in_array($status,['pending','approved','rejected'],true))fail('Invalid review status.');query('UPDATE reviews SET status=? WHERE id=?',[$status,$id]);audit('review.updated',$id);respond(['message'=>'Review updated.']);}
    }
    fail('Endpoint not found.',404);
}catch(InvalidArgumentException $e){if($pdo->inTransaction())$pdo->rollBack();fail($e->getMessage(),422);
}catch(PDOException $e){if($pdo->inTransaction())$pdo->rollBack();if($e->getCode()==='23000')fail('This record already exists or conflicts with an existing record.',409);error_log('Store database request failed: '.$e->getCode());fail('The request could not be completed. Please try again.',500);
}catch(Throwable $e){if($pdo->inTransaction())$pdo->rollBack();error_log('Store API failed: '.get_class($e));fail('The request could not be completed. Please try again.',500);}
