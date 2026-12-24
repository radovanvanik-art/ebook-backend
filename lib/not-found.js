'use strict';

const notFoundPage = () => `<!DOCTYPE html>
<html lang="sk">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Stránka sa nenašla | Radovan Vaník</title>
<meta name="robots" content="noindex">
</head>
<body class="art-page">
<main>
<header class="art-head art-404">
  <div class="art-wrap">
    <h1>Táto stránka neexistuje</h1>
    <p class="art-meta">Adresa je nesprávna alebo sa stránka presunula. Skúste jednu z týchto:</p>
    <nav class="art-related" aria-label="Odporúčané stránky"><a href="/">Úvodná stránka</a><a href="/blogy">Články o nehnuteľnostiach</a><a href="/eknihy">E-knihy zadarmo</a><a href="/ocenenie-bytu">Ocenenie nehnuteľnosti</a></nav>
  </div>
</header>
</main>
</body>
</html>`;

module.exports = { notFoundPage };
