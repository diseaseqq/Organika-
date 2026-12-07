# Развёртывание сайта на Linux VPS через Git

Сайт — статический HTML/CSS/JavaScript, серверный runtime не требуется. Инструкция рассчитана на Ubuntu 22.04/24.04, Nginx и репозиторий GitHub `https://github.com/diseaseqq/Organika-.git`.

## 1. Подготовьте DNS и доступ

У регистратора домена добавьте записи:

- `A` для `@` → IPv4 адрес VPS;
- `A` для `www` → тот же адрес (если будете использовать `www`).

Дождитесь обновления DNS. Убедитесь, что на VPS разрешены входящие соединения TCP `22`, `80` и `443`.

Для публичного GitHub-репозитория достаточно HTTPS-ссылки ниже. Если репозиторий приватный, настройте на VPS SSH-ключ и добавьте его в GitHub как Deploy key с правом чтения репозитория; затем используйте SSH-адрес репозитория вместо HTTPS.

## 2. Установите Git и Nginx

Подключитесь к VPS с Windows PowerShell:

```powershell
ssh USER@SERVER_IP
```

Замените `USER` и `SERVER_IP` на имя пользователя и IP вашего сервера. На сервере выполните:

```bash
sudo apt update
sudo apt install -y git nginx
```

## 3. Склонируйте сайт

```bash
sudo git clone https://github.com/diseaseqq/Organika-.git /var/www/organika
sudo chown -R www-data:www-data /var/www/organika
sudo find /var/www/organika -type d -exec chmod 755 {} \;
sudo find /var/www/organika -type f -exec chmod 644 {} \;
```

Проверьте, что главная страница находится по пути `/var/www/organika/index.html`. Если репозиторий содержит сайт во вложенной папке, укажите эту папку в `root` Nginx вместо корня репозитория.

## 4. Настройте Nginx

Создайте конфигурацию сайта:

```bash
sudo nano /etc/nginx/sites-available/organika
```

Вставьте конфигурацию для домена `diseaseqq.ru`:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name diseaseqq.ru www.diseaseqq.ru;

    root /var/www;
    index index.html;
    charset utf-8;

    location = /organika {
        return 301 /organika/;
    }

    location ^~ /organika/ {
        try_files $uri $uri/ =404;
    }

    location / {
        return 404;
    }

    location ~* \.(?:css|js|png|jpe?g|webp|svg|ico|woff2?)$ {
        expires 7d;
        add_header Cache-Control "public";
        try_files $uri =404;
    }

    location ~ /\. {
        deny all;
    }
}
```

Сохраните файл в nano: `Ctrl+O`, `Enter`, затем `Ctrl+X`. Активируйте конфигурацию и проверьте её:

```bash
sudo ln -s /etc/nginx/sites-available/organika /etc/nginx/sites-enabled/organika
sudo nginx -t
sudo systemctl reload nginx
```

Если ссылка уже существует, не создавайте её повторно. Если открывается стандартная страница Nginx, отключите стандартный хост:

```bash
sudo unlink /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

Откройте `http://diseaseqq.ru/organika/` и убедитесь, что загружаются главная страница, изображения и остальные страницы.

## 5. Включите HTTPS

Когда DNS домена указывает на VPS, выполните:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d diseaseqq.ru -d www.diseaseqq.ru
```

Укажите действующий адрес электронной почты и выберите перенаправление HTTP на HTTPS. Проверьте автоматическое обновление сертификата:

```bash
sudo certbot renew --dry-run
```

## Обновление сайта после изменений в GitHub

После отправки новых изменений в GitHub зайдите на VPS и выполните:

```bash
cd /var/www/organika
sudo git pull --ff-only
sudo chown -R www-data:www-data /var/www/organika
```

Перезапуск Nginx для обновления статических файлов не нужен. Страница будет доступна по `https://diseaseqq.ru/organika/`. Если браузер показывает старые стили или скрипты, обновите страницу без кэша (`Ctrl+F5`). Команда `git pull --ff-only` обновит сайт, если рабочая копия не содержит локальных изменений и ветка может быть обновлена без слияния.

## Важно о форме обратной связи

Текущая форма показывает подтверждение в браузере, но сама по себе не отправляет заявку на почту или сервер. Чтобы получать заявки, нужно отдельно подключить backend/API или сервис обработки форм и настроить его адрес в `script.js`.