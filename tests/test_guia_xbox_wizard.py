# -*- coding: utf-8 -*-
"""Testes automatizados do guia interativo do Xbox One/Series (guias/xbox/wizard.js).

Doc: docs/modules/chatbot-whatsapp/areas/prompt-kb/bugs/2026-12-01-guia-interativo-xbox-one-series-pode-apagar-emuladores-e-tem-prints-e-caminhos-errados.md
"""
import json
import os
import shutil
import subprocess
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
HARNESS = os.path.join(HERE, "guia_xbox_wizard_harness.js")
NODE = shutil.which("node")


def rodar(modo):
    proc = subprocess.run(
        [NODE, HARNESS, modo],
        capture_output=True,
        text=True,
        encoding="utf-8",
        timeout=60,
    )
    if proc.returncode != 0:
        raise AssertionError(f"harness falhou ({modo}): {proc.stderr}")
    return json.loads(proc.stdout)


@unittest.skipIf(NODE is None, "node nao instalado")
class TestGuiaXboxT1(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = rodar("t1")

    def test_segundo_pacote_comeca_no_passo_5_e_nunca_no_passo_2(self):
        self.assertEqual(len(self.data["segundoPacote"]), 18)
        for item in self.data["segundoPacote"]:
            with self.subTest(combo=item["combo"]):
                self.assertEqual(item["passo"], 5)
                self.assertTrue(item["preparado"])
                self.assertIn("prep=1", item["hash"])

    def test_passo_2_avisa_perigo_se_console_ja_preparado(self):
        html = self.data["passo2Preparado"]
        self.assertIn("alert-danger", html)
        self.assertIn("Passo 5", html)

    def test_links_de_etapas_e_jogos_abrem_no_passo_certo_e_resistem_a_reload(self):
        esperado = {
            "1-modo-dev.html": 1,
            "2-device-portal.html": 2,
            "3-emuladores.html": 5,
            "4-xbox360-xenia.html": 7,
            "5-classicos-retroarch.html": 7,
            "6-ps2-xbsx2.html": 7,
        }
        for item in self.data["linksEtapas"]:
            pg = item["pagina"]
            with self.subTest(pagina=pg):
                self.assertEqual(item["passo"], esperado[pg])
                self.assertEqual(item["passoAposReload"], esperado[pg])
                if pg.startswith(("4-", "5-", "6-")):
                    self.assertIn("target=7", item["hashInicial"])
                    self.assertIn("Passo 1", item["stageHtml"])

    def test_links_fallback_sem_passo_abrem_no_passo_5(self):
        for item in self.data["fallbackLinks"]:
            with self.subTest(jogo=item["jogo"]):
                self.assertEqual(item["passo"], 5)
                self.assertEqual(item["modo"], "fallback")

    def test_links_antigos_e_target_completo_continuam_funcionando(self):
        mapa = {x["label"]: x for x in self.data["linksAntigos"]}
        self.assertEqual(mapa["passo7"]["passo"], 7)
        self.assertEqual(mapa["passo8"]["passo"], 8)
        self.assertEqual(mapa["target7completo"]["passo"], 7)

    def test_passo_2_recomenda_30_gb_na_memoria_interna_para_todos_os_pacotes(self):
        for jogo in ("retroarch", "xenia", "ps2"):
            with self.subTest(jogo=jogo):
                self.assertIn("30 GB", self.data["passo2Texto"][jogo])


@unittest.skipIf(NODE is None, "node nao instalado")
class TestGuiaXboxT3(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = rodar("t3")

    def test_alerta_vermelho_antes_da_acao_de_formatar_e_opcao_que_preserva(self):
        for chave, html in self.data.items():
            with self.subTest(caminho=chave):
                pos_alerta = html.find("ATENÇÃO ANTES DE FORMATAR")
                self.assertGreater(pos_alerta, -1)
                self.assertIn("micro-note-danger", html)
                self.assertIn("Formatar e preparar do zero (NTFS)", html)
                self.assertIn("letra", html)
                pos_acao = html.find("Formatar e preparar para Xbox One") if "xenia" in chave else html.find("Formatar...")
                self.assertGreater(pos_acao, pos_alerta)

    def test_ps2_usb_ensina_passo_a_passo_de_formatar_no_windows(self):
        html = self.data["ps2_app_usb"]
        self.assertIn("Explorador de Arquivos", html)
        self.assertIn("Formatação rápida", html)
        self.assertIn("NTFS", html)


@unittest.skipIf(NODE is None, "node nao instalado")
class TestGuiaXboxT4(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = rodar("t4")

    def test_aviso_antes_de_desinstalar_causa_correta_e_lembrete_game(self):
        for chave, html in self.data.items():
            with self.subTest(caminho=chave):
                pos_aviso = html.find("ATENÇÃO ANTES DE DESINSTALAR")
                pos_uninst = html.find("Uninstall")
                self.assertGreater(pos_aviso, -1)
                self.assertGreater(pos_uninst, pos_aviso)
                self.assertIn("versão igual ou mais recente", html)
                self.assertNotIn("versão antiga do Xenia", html)
                self.assertIn("refaça o Passo 6", html)
                self.assertIn("saves", html)


@unittest.skipIf(NODE is None, "node nao instalado")
class TestGuiaXboxT6(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = rodar("t6")

    def test_todos_os_botoes_de_troca_sao_validos_nos_15_caminhos(self):
        self.assertEqual(self.data["problemas"], [])

    def test_xenia_fallback_sem_usb_nao_manda_subir_por_localstate_nem_usa_print_retroarch(self):
        html = self.data["xeniaFbSemUsb"]
        self.assertNotIn("LocalState", html)
        self.assertNotIn("p7-retroarch-upload-roms", html)
        self.assertIn("NÃO tente enviar a pasta do jogo pelo navegador", html)

    def test_xenia_fallback_usb_passo_8_separa_app_antigo_do_novo(self):
        html = self.data["xeniaFbUsbP8"]
        lista = html.split('<div class="help-section">')[0]
        self.assertIn("Xenia Clássico", lista)
        self.assertNotIn("Se você instalou o Novo Xenia", lista)


@unittest.skipIf(NODE is None, "node nao instalado")
class TestGuiaXboxT7(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = rodar("t7")

    def test_tabela_cobre_todas_as_19_pastas_com_3_colunas_e_nomes_da_tv(self):
        table = self.data["table"]
        self.assertEqual(len(table["headers"]), 3)
        self.assertIn("Nome do sistema", table["headers"][1])
        self.assertEqual(len(table["rows"]), 19)
        texto_linhas = "\n".join(" | ".join(r) for r in table["rows"])
        for pasta in ("a26", "a78", "arcade", "gb", "gba", "gbc", "genesis", "gg", "lynx",
                      "n64", "nes", "ngc", "ngp", "pce", "psx", "sms", "snes", "ws", "wsc"):
            with self.subTest(pasta=pasta):
                self.assertIn(pasta, texto_linhas)
        # Renderizacao HTML das 3 colunas e item de repetir para cada console
        html = self.data["html"]
        self.assertIn("Nintendo - Game Boy Advance (mGBA)", html)
        self.assertIn("SNK - Neo Geo Pocket Color", html)
        self.assertIn("Repita os itens 1 a 4 para cada console", html)
        self.assertIn("PCSX ReARMed", html)


if __name__ == "__main__":
    unittest.main()
