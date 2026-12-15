// Blackjack: starts the page: straight to a table from an invite (?table=ID), otherwise the lobby.
{const t=new URLSearchParams(location.search).get('table');if(t&&/^\d+$/.test(t))enter(+t);else showLobby()}
