# 観たログ

同じ映画を何度観ても、観た回数ぶん記録できる個人用の映画記録Webアプリです（非商用・広告なし）。

公開URL：https://rocket-lumiere17.github.io/mitalog/

## 記録の保存先

- **端末の中**：記録はブラウザのlocalStorageに保存され、電波がなくても記録できます。アプリ本体は `sw.js`（Service Worker）で端末に控えておくので、電波がない場所でもアプリを開けます。ネットにつながるときは、毎回最新のアプリ本体を読み込みます。
- **クラウド（Googleでログインしたとき）**：Firebase（Cloud Firestore）に保存され、スマホ・PC・新しい端末で同じ記録を見たり編集したりできます。ほかの端末での変更は自動で反映されます。
  - ログインはFirebase AuthenticationのGoogleログインです。
  - 保存先は `users/{ユーザーID}/movies/{作品ID}` と `users/{ユーザーID}/meta/tmdb`（TMDBのAPIキー）です。
  - Firestoreのセキュリティルールで、決めたアカウント本人だけが読み書きできるようにしています。
  - Firebaseは無料のSparkプランで使っています（支払い方法の登録なし。無料枠を超えると、その日は止まるだけで請求はされません）。
- **ファイルの控え**：設定の「バックアップを保存」で、全記録をJSONファイルとして書き出せます。設定の「バックアップから読み込む」で戻せます。バックアップのファイルはこのリポジトリには置きません。

`index.html` に書かれているFirebaseの設定値（apiKeyなど）は、Firebaseの説明どおり公開されても問題のない値です。データはセキュリティルールで守っています。

## データの出典

### 作品データ・ポスター画像：TMDB

![TMDB](https://www.themoviedb.org/assets/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg)

This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.
https://www.themoviedb.org

TMDBのデータはこのリポジトリには含まれていません。アプリの利用者が自分のTMDB APIキーを使い、実行時に取得します。TMDBの利用規約に従い、取得した作品情報は約5か月ごとに取り直し、6か月を過ぎても取り直せなかった情報は自動で消します。

## ファイル

`index.html`、`sw.js`、`manifest.webmanifest`、アイコン画像（`icon-180.png`、`icon-192.png`、`icon-512.png`）がアプリ本体です。
