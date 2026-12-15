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
                if item["de"] == "retroarch":
                    # Jogos Classicos rodam no navegador sem Modo Dev: ir para Xenia/PS2 precisa ativar o Modo Dev no Passo 1
                    self.assertEqual(item["passo"], 1)
                    self.assertFalse(item["preparado"])
                elif item["para"] == "retroarch":
                    # Jogos Classicos pelo navegador abrem no Passo 1 (fluxo proprio de 3 passos)
                    self.assertEqual(item["passo"], 1)
                    self.assertTrue(item["preparado"])
                else:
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
            "5-classicos-retroarch.html": 1,
            "6-ps2-xbsx2.html": 7,
        }
        for item in self.data["linksEtapas"]:
            pg = item["pagina"]
            with self.subTest(pagina=pg):
                self.assertEqual(item["passo"], esperado[pg])
                self.assertEqual(item["passoAposReload"], esperado[pg])
                if pg in ("4-xbox360-xenia.html", "6-ps2-xbsx2.html"):
                    self.assertIn("target=7", item["hashInicial"])
                    self.assertIn("Passo 1", item["stageHtml"])
                elif pg == "5-classicos-retroarch.html":
                    self.assertEqual(item["hashInicial"], "#jogo=retroarch")
                    self.assertIn("play.digitalstoregames.com", item["stageHtml"])

    def test_links_fallback_sem_passo_abrem_no_passo_5(self):
        for item in self.data["fallbackLinks"]:
            with self.subTest(jogo=item["jogo"]):
                self.assertEqual(item["passo"], 5)
                self.assertEqual(item["modo"], "fallback")

    def test_links_antigos_e_target_completo_continuam_funcionando(self):
        mapa = {x["label"]: x for x in self.data["linksAntigos"]}
        # Link legado de retroarch com passo=7 cai com seguranca no Passo 1 do novo fluxo de navegador (3 passos)
        self.assertEqual(mapa["passo7"]["passo"], 1)
        self.assertEqual(mapa["passo8"]["passo"], 8)
        self.assertEqual(mapa["target7completo"]["passo"], 7)

    def test_passo_2_recomenda_30_gb_na_memoria_interna_para_todos_os_pacotes(self):
        for jogo in ("xenia", "ps2"):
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

    def test_classicos_pelo_navegador_pula_pc_usb_e_modo_dev_com_so_o_video(self):
        self.assertEqual(self.data["totalPassos"], 1)
        self.assertEqual(self.data["passoInicio"], 1)
        self.assertTrue(self.data["pcSkipped"])

        # Voltar no Passo 1 retorna para a Pergunta 2 sem ficar preso em loop
        self.assertEqual(self.data["voltaPergunta"]["passo"], 0)
        self.assertIsNone(self.data["voltaPergunta"]["jogo"])
        self.assertIn("Quais jogos você quer instalar agora", self.data["voltaPergunta"]["stage"])

        # Pergunta 2 descreve que os Classicos rodam direto no navegador sem Modo Dev
        self.assertIn("Direto no navegador", self.data["q2Html"])
        self.assertIn("Microsoft Edge", self.data["q2Html"])

        p1 = self.data["p1Html"]
        self.assertIn("play.digitalstoregames.com", p1)
        self.assertIn("tutorial-xbox-one-series-navegador.mp4", p1)
        self.assertIn("tutorial-xbox-one-series-navegador.jpg", p1)
        self.assertIn("btn-finish", p1)
        self.assertNotIn("micro-list", p1)
        self.assertNotIn("RetroArch", p1)
        self.assertNotIn("roms10gb.zip", p1)
        self.assertNotIn("Leave Dev Mode", p1)
        self.assertIn("Clássicos pelo Navegador", self.data["chipsP1"])
        self.assertNotIn("PC Windows", self.data["chipsP1"])
        self.assertIn("Clássicos (Navegador Edge)", self.data["whatsappP1"])


@unittest.skipIf(NODE is None, "node nao instalado")
class TestGuiaXboxT8(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = rodar("t8")

    def test_perguntas_no_celular_nao_dizem_de_4(self):
        for lbl in self.data["perguntas"]:
            self.assertNotIn("de 4", lbl)

    def test_passo_1_dividido_em_duas_partes_com_cadastro_e_10_minutos(self):
        self.assertIn("Parte 1 de 2", self.data["p1Parte1"])
        self.assertIn("RG ou CNH", self.data["p1Parte1"])
        self.assertIn("selfie", self.data["p1Parte1"])
        self.assertEqual(self.data["p1AposNext1"], {"passo": 1, "parte": 1})
        self.assertIn("10 minutos", self.data["p1Parte2"])
        self.assertEqual(self.data["p1AposNext2"], {"passo": 2, "parte": 0})

    def test_passos_2_a_8_textos_e_rodape_corrigidos(self):
        self.assertIn("Manage dev storage", self.data["p2Xenia"])
        self.assertIn("visitar este site", self.data["p4Mob"])
        self.assertNotIn("que você criou em", self.data["p4Mob"])
        self.assertIn("não aparece em Games and apps", self.data["p5"])
        self.assertIn("Após o Xbox reiniciar", self.data["p6"])
        self.assertIn("play.digitalstoregames.com", self.data["p1Nav"])
        self.assertIn("tutorial-xbox-one-series-navegador.mp4", self.data["p1Nav"])
        self.assertIn("Folder Settings", self.data["p7Ps2Usb"])
        self.assertIn("Configurações do Perfil", self.data["p7Ps2Usb"])
        self.assertIn("Baixar Todos os 2 Discos (Fila)", self.data["p8Xenia"])
        self.assertIn("Xbox One", self.data["whatsappNote"])
        self.assertIn("Clássicos (Navegador Edge)", self.data["whatsappNote"])
        self.assertIn("Passo 1", self.data["whatsappNote"])


@unittest.skipIf(NODE is None, "node nao instalado")
class TestGuiaXboxT12(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = rodar("t12")

    def test_passo_1_parte_1_mostra_ajudas_de_cobranca_e_documento(self):
        p1 = self.data["p1Parte1"]
        self.assertIn("pediu cartão de crédito ou cobrou US$ 19 / US$ 99", p1)
        self.assertIn("foto do documento (RG/selfie)", p1)
        self.assertNotIn("não aparece onde digitar o código", p1)

        p2 = self.data["p1Parte2"]
        self.assertIn("não aparece onde digitar o código", p2)
        self.assertIn("Mudar e reiniciar", p2)
        self.assertIn("Versão para computador", p2)
        self.assertIn("storedeveloper.microsoft.com", p2)
        self.assertIn("Ajuda + suporte", p2)
        self.assertNotIn("pediu cartão de crédito ou cobrou US$ 19 / US$ 99", p2)

    def test_passo_7_xenia_fallback_dividido_preserva_parte(self):
        self.assertIn("Parte 1 de 2", self.data["p7Parte1"])
        self.assertIn("Parte 2 de 2", self.data["p7Parte2"])

    def test_parte_preservada_no_hash_ao_recarregar_e_limpa_em_passo_simples(self):
        self.assertIn("parte=1", self.data["p1HashParte2"])
        self.assertEqual(self.data["p1ReloadParte"], 1)
        self.assertIn("parte=1", self.data["p7HashParte2"])
        self.assertEqual(self.data["p7ReloadParte"], 1)
        self.assertEqual(self.data["p2StaleParte"], 0)
        self.assertNotIn("parte=1", self.data["p2StaleHash"])


@unittest.skipIf(NODE is None, "node nao instalado")
class TestGuiaXboxT13(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = rodar("t13")

    def test_ps2_fallback_usb_tem_preparo_ntfs_permissoes_e_alerta_antes_de_formatar(self):
        html = self.data["ps2FbUsbP7"]
        pos_alerta = html.find("ATENÇÃO ANTES DE FORMATAR")
        pos_formatar = html.find("Formatar...")
        self.assertGreater(pos_alerta, -1)
        self.assertGreater(pos_formatar, pos_alerta)
        self.assertIn("NTFS", html)
        self.assertIn("XboxMediaUSB v2.2", html)

    def test_ps2_fallback_sem_usb_usa_pasta_roms_alinhada_ao_print(self):
        html = self.data["ps2FbMobP8"]
        self.assertIn("pasta <code>roms</code>", html)
        self.assertNotIn("pasta <code>games</code>", html)

    def test_ps2_app_usb_cita_pasta_ps2_no_passo_8(self):
        self.assertIn("<code>ps2</code>", self.data["ps2AppUsbP8"])

    def test_passo_5_celular_nao_cita_windows_na_ajuda(self):
        html = self.data["p5Mob"]
        self.assertNotIn("Windows deu erro de certificado", html)
        self.assertIn("no celular e ele não abriu", html)

    def test_xenia_fallback_usb_passo_7_dividido_em_duas_partes(self):
        self.assertIn("Parte 1 de 2", self.data["xFbUsbP7P1"])
        self.assertIn("Pendrive/HD preparado encontrado", self.data["xFbUsbP7P1"])
        self.assertIn("Parte 2 de 2", self.data["xFbUsbP7P2"])
        self.assertIn("Filtrar títulos", self.data["xFbUsbP7P2"])


class TestGuiaXboxT14(unittest.TestCase):
    def test_versoes_reserva_e_pagina_sair_sincronizadas_com_version_json(self):
        import re
        guia = os.path.normpath(os.path.join(HERE, "..", "guias", "xbox"))
        with open(os.path.join(guia, "version.json"), encoding="utf-8") as f:
            ver = json.load(f)["v"]
        self.assertTrue(ver)
        for fname in ("index.html", "7-sair-modo-dev.html"):
            with open(os.path.join(guia, fname), encoding="utf-8") as f:
                html = f.read()
            self.assertIn(f'style.css?v={ver}', html, fname)
            self.assertIn(f'var FALLBACK_VER = "{ver}";', html, fname)
            self.assertIn('version.json?t=', html, fname)
            self.assertNotIn("20261201-225000", html, fname)
            self.assertNotIn("20261129c", html, fname)
        with open(os.path.join(guia, "wizard.js"), encoding="utf-8") as f:
            js = f.read()
        m = re.search(r'var ASSET_VER = window\.__XBOX_GUIDE_VER \|\| "([^"]+)";', js)
        self.assertIsNotNone(m)
        self.assertEqual(m.group(1), ver)


class TestGuiaXboxT17(unittest.TestCase):
    def test_index_carrega_wizard_em_paralelo_sem_tela_branca_nem_timeout_bloqueante(self):
        guia = os.path.normpath(os.path.join(HERE, "..", "guias", "xbox"))
        with open(os.path.join(guia, "version.json"), encoding="utf-8") as f:
            ver = json.load(f)["v"]
        with open(os.path.join(guia, "index.html"), encoding="utf-8") as f:
            html = f.read()
        self.assertIn(f'src="wizard.js?v={ver}" defer data-cfasync="false"', html)
        self.assertIn("background:#0b0f14", html)
        self.assertIn("Carregando seu guia passo a passo", html)
        self.assertIn("data:image/svg+xml", html)
        self.assertNotIn("setTimeout(function () { boot(", html)

    def test_redirecionamentos_1_a_6_sem_rocket_loader_e_sem_css_externo(self):
        guia = os.path.normpath(os.path.join(HERE, "..", "guias", "xbox"))
        for fname in (
            "1-modo-dev.html",
            "2-device-portal.html",
            "3-emuladores.html",
            "4-xbox360-xenia.html",
            "5-classicos-retroarch.html",
            "6-ps2-xbsx2.html",
        ):
            with open(os.path.join(guia, fname), encoding="utf-8") as f:
                html = f.read()
            self.assertIn('<script data-cfasync="false">window.location.replace(', html, fname)
            self.assertNotIn('href="style.css"', html, fname)


@unittest.skipIf(NODE is None, "node nao instalado")
class TestGuiaXboxT18(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = rodar("t18")

    def test_banner_explica_guia_de_fotos_em_target_mas_nao_em_index_puro(self):
        self.assertIn("Guia visual de fotos e vídeos", self.data["htmlBannerTarget2"])
        self.assertIn("não instala nada nem entra no Xbox", self.data["htmlBannerTarget2"])
        self.assertIn("Passo 2", self.data["htmlBannerTarget2"])
        self.assertNotIn("Guia visual de fotos e vídeos", self.data["htmlIndexPuro"])

    def test_perfil_salvo_no_localstorage_pula_perguntas_em_links_de_etapa_e_respeita_url_e_reset(self):
        self.assertEqual(self.data["h1Passo"], 1)
        self.assertEqual(self.data["h2Passo"], 2)
        self.assertEqual(self.data["h2Console"], "one")
        self.assertEqual(self.data["h2Jogo"], "xenia")
        self.assertEqual(self.data["h2Pc"], "sim")
        # Parametro explicito da URL prevalece sobre o localStorage
        self.assertEqual(self.data["hPs2Passo"], 7)
        self.assertEqual(self.data["hPs2Jogo"], "ps2")
        self.assertEqual(self.data["hPs2Console"], "one")
        # index.html puro continua comecando nas perguntas
        self.assertEqual(self.data["hPuroDepoisPasso"], 0)
        # Botao Recomecar limpa o perfil salvo
        self.assertEqual(self.data["hAposResetPasso"], 0)


@unittest.skipIf(NODE is None, "node nao instalado")
class TestGuiaXboxAtualizarXenia(unittest.TestCase):
    """Doc: docs/modules/chatbot-whatsapp/areas/prompt-kb/bugs/2026-12-07-guia-xbox-nao-ensina-a-atualizar-o-novo-xenia-e-o-link-curto-do-app-cai-num-aviso-de-so-fotos.md"""

    @classmethod
    def setUpClass(cls):
        cls.data = rodar("atualizar")

    def test_link_do_aviso_mostra_banner_de_atualizacao_e_nao_o_de_so_fotos(self):
        html = self.data["bannerPerguntas"]
        self.assertIn("Você veio atualizar o Novo Xenia", html)
        self.assertIn("sai desta página", html)
        self.assertNotIn("não instala nada", html)

    def test_hash_mantem_atualizar_depois_das_perguntas_e_dos_botoes(self):
        for chave in ("cel", "pc"):
            with self.subTest(aparelho=chave):
                self.assertEqual(self.data[chave]["passo"], 5)
                self.assertIn("atualizar=1", self.data[chave]["hash"])
        self.assertEqual(self.data["aposPasso3"]["passo"], 3)
        self.assertIn("atualizar=1", self.data["aposPasso3"]["hash"])

    def test_passo_5_tem_bloco_de_atualizacao(self):
        cel = self.data["cel"]["html"]
        self.assertIn("Como atualizar o Novo Xenia", cel)
        self.assertIn("Não desinstale", cel)
        self.assertIn("Remote Access", cel)
        self.assertIn("desligue o 4G/5G", cel)
        self.assertIn("xenia-uwp (1).msixbundle", cel)
        self.assertIn("Versao instalada", cel)
        self.assertNotIn("Console já preparado", cel)
        pc = self.data["pc"]["html"]
        bloco_pc = pc.split("Como atualizar o Novo Xenia")[1].split("</ol>")[0]
        self.assertNotIn("4G/5G", bloco_pc)

    def test_link_antigo_sem_parametro_continua_igual(self):
        self.assertIn("não instala nada", self.data["bannerSemParam"])
        self.assertNotIn("Como atualizar o Novo Xenia", self.data["semParamHtml"])
        self.assertIn("Console já preparado", self.data["semParamHtml"])

    def test_xenia_classico_ignora_atualizar(self):
        self.assertNotIn("Como atualizar o Novo Xenia", self.data["fallbackHtml"])

    def test_ajuda_0x80073d06_corrigida_e_com_caso_de_atualizacao_so_no_novo_xenia(self):
        helps = self.data["helps"]
        for chave, texto in helps.items():
            with self.subTest(ramo=chave):
                self.assertNotIn("bloqueia instalar outra versão por cima", texto)
                self.assertIn("igual ou mais antiga", texto)
        self.assertIn("Veio atualizar pelo aviso do Xenia", helps["xenia/app"])
        for chave in ("xenia/fallback", "ps2/app"):
            self.assertNotIn("Veio atualizar", helps[chave], chave)


@unittest.skipIf(NODE is None, "node nao instalado")
class TestGuiaXboxXeniaCelular(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = rodar("xenia_celular")

    def test_xenia_celular_exibe_so_o_video_unico_para_series_e_one(self):
        self.assertEqual(self.data["seriesPassos"], 1)
        self.assertEqual(self.data["seriesPassoInicio"], 1)
        self.assertEqual(self.data["onePassos"], 1)
        self.assertEqual(self.data["clampedPasso"], 1)

        for key in ("seriesHtml", "oneHtml"):
            html = self.data[key]
            self.assertIn("tutorial-xbox-one-series-xenia-celular.mp4", html)
            self.assertIn("tutorial-xbox-one-series-xenia-celular.jpg", html)
            self.assertIn("storedeveloper.microsoft.com", html)
            self.assertIn("xenia-uwp.msixbundle", html)
            self.assertIn("btn-finish", html)
            self.assertNotIn("micro-list", html)

        self.assertIn("Xbox Series S/X", self.data["chips"])
        self.assertIn("Só Celular", self.data["chips"])
        self.assertIn("Xbox 360 (Xenia)", self.data["whatsapp"])

    def test_voltar_e_alternar_fallback_funcionam_limpos(self):
        vp = self.data["voltaPergunta"]
        self.assertEqual(vp["passo"], 0)
        self.assertEqual(vp["jogo"], "xenia")
        self.assertIsNone(vp["pc"])
        self.assertIn("computador", vp["html"])

        self.assertEqual(self.data["fbModo"], "fallback")
        self.assertEqual(self.data["fbStep"], 5)
        self.assertEqual(self.data["backModo"], "app")
        self.assertEqual(self.data["backPasso"], 1)


if __name__ == "__main__":
    unittest.main()
