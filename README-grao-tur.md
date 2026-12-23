# Grão Tur

[Site publicado](https://grao-tur.gfig.space) · [Guia do projeto](graotur/README.md)

Abra `index.html` para testar localmente. Publique o site com um push para a branch `master`. A VPS consulta o repositório público a cada minuto, sem credenciais de escrita. Só o HTML e os recursos de `graotur/` são servidos ao visitante.

## Publicação na VPS

O Caddy do host encaminha o endereço HTTPS para o Nginx do Docker em `127.0.0.1:3188`. A pasta `/srv/grao-tur/public` é montada apenas para leitura no contêiner. A unidade systemd usa a conta local `grao-tur` para buscar o commit, verificar os arquivos e trocar o link `current` de forma atômica. Se a verificação HTTP do HTML falhar, a unidade volta para a versão anterior quando disponível. Uma falha no download mantém a versão ativa.

Confira a versão em [version.txt](https://grao-tur.gfig.space/version.txt) e compare com `git rev-parse origin/master`. Para desfazer uma publicação, reverta o commit no Git e envie a reversão para `master`.

Comandos de operação no servidor

```sh
cd /srv/grao-tur
docker compose ps
systemctl list-timers grao-tur.timer
journalctl -u grao-tur.service -n 20
systemctl start grao-tur.service
```

As configurações em `deploy/` são administradas separadamente. O serviço automático não executa scripts recebidos pelo Git. Para atualizar a infraestrutura, revise e instale os arquivos em `/srv/grao-tur` e as unidades em `/etc/systemd/system`. Rode `systemctl daemon-reload` após alterar as unidades e `docker compose up -d --force-recreate` após alterar a configuração do contêiner. O arquivo `deploy/Caddyfile` contém apenas o bloco deste domínio. Preserve os outros sites ao atualizar `/etc/caddy/Caddyfile`, valide com `caddy validate --config /etc/caddy/Caddyfile` e recarregue com `systemctl reload caddy`.
