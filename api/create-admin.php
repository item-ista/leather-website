<?php
// CLI only: php api/create-admin.php admin@example.com "Your name"
declare(strict_types=1);
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
$email=$argv[1]??'';$name=$argv[2]??'Administrator';
if(!filter_var($email,FILTER_VALIDATE_EMAIL)){fwrite(STDERR,"Usage: php api/create-admin.php admin@example.com \"Your name\"\n");exit(1);}
$file=__DIR__.'/config.local.php';if(!is_file($file)){fwrite(STDERR,"Configure api/config.local.php first.\n");exit(1);}
$config=require $file;
fwrite(STDOUT,"Enter a strong password (minimum 12 characters). Input may be visible in this terminal:\n");$password=rtrim(fgets(STDIN),"\r\n");
if(strlen($password)<12||strlen($password)>72){fwrite(STDERR,"Password must be between 12 and 72 bytes.\n");exit(1);}
try{$pdo=new PDO("mysql:host={$config['db_host']};port=".($config['db_port']??3306).";dbname={$config['db_name']};charset=utf8mb4",$config['db_user'],$config['db_password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_EMULATE_PREPARES=>false]);$q=$pdo->prepare('INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,?)');$q->execute([$name,strtolower($email),password_hash($password,PASSWORD_DEFAULT),'admin']);fwrite(STDOUT,"Administrator created. No default password was installed.\n");}catch(Throwable $e){fwrite(STDERR,"Could not create the administrator. Check the connection and whether the email already exists.\n");exit(1);}
