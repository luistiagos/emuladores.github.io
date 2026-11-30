# -*- coding: utf-8 -*-
"""Erro do CardBrick nao apaga o formulario e diz a causa.

Roda tests/checkout_cardbrick_error_harness.js (node + vm, DOM e MercadoPago dublados)
contra shared/payment.js. Antes, qualquer onError -- inclusive a consulta pelo BIN de um
cartao do Reino Unido, nao critica para o Mercado Pago -- trocava o formulario por
"Erro no formulario. Tente novamente." e o erro so ia para o console do celular.
Doc: docs/modules/pagamentos/bugs/2026-11-30-erro-do-cardbrick-apaga-o-formulario-e-esconde-a-causa-do-cartao-recusado.md
"""
import json
import os
import shutil
import subprocess
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
HARNESS = os.path.join(HERE, "checkout_cardbrick_error_harness.js")
NODE = shutil.which("node")


def rodar(erro, *extra):
    proc = subprocess.run(
        [NODE, HARNESS, json.dumps(erro), *extra],
        capture_output=True, text=True, encoding="utf-8", timeout=60,
    )
    if proc.returncode != 0:
        raise AssertionError(f"harness falhou: {proc.stderr}")
    return json.loads(proc.stdout)


BIN = {"type": "non_critical", "cause": "get_card_bin_payment_methods_failed",
       "message": "Failed to get payment methods using card bin"}


@unittest.skipIf(NODE is None, "node nao instalado")
class TestErroDoCardBrick(unittest.TestCase):
    def test_nao_critico_mantem_o_formulario_e_mostra_causa_e_alternativa(self):
        r = rodar(BIN)
        self.assertEqual(r["brick"], "BRICK-MONTADO")
        self.assertEqual(r["unmounts"], 0)
        self.assertIn("reconhecer este cartão", r["status"])
        self.assertIn("PIX ou Mercado Pago", r["status"])
        self.assertNotIn("Tente novamente", r["status"])

    def test_critico_troca_o_formulario_pela_causa_e_alternativa(self):
        for erro in ({"type": "critical", "cause": "fields_setup_failed"},
                     {"cause": "fields_setup_failed"},
                     {"type": "critical", "cause": "causa_nova"}):
            with self.subTest(erro=erro):
                r = rodar(erro)
                self.assertNotEqual(r["brick"], "BRICK-MONTADO")
                self.assertIn("PIX ou Mercado Pago", r["brick"])
                self.assertEqual(r["unmounts"], 1)
                self.assertEqual(r["status"], "")

    def test_erro_sem_formato_conhecido_nao_apaga_o_formulario(self):
        for erro in (None, {}, "string solta"):
            with self.subTest(erro=erro):
                r = rodar(erro)
                self.assertEqual(r["brick"], "BRICK-MONTADO")
                self.assertIn("PIX ou Mercado Pago", r["status"])

    def test_aviso_some_ao_remontar_e_ao_trocar_o_bin(self):
        r = rodar(BIN)
        self.assertEqual(r["statusAposMontar"], "")
        self.assertEqual(r["statusAposBinChange"], "")

    def test_erro_vai_para_a_telemetria_sem_dado_de_cartao(self):
        r = rodar(BIN)
        self.assertEqual(len(r["logs"]), 1)
        log = r["logs"][0]
        self.assertEqual(log["file"], "shared/payment.js")
        self.assertEqual(log["method"], "_loadCardBrick.onError")
        self.assertEqual(json.loads(log["message"]), {
            "type": "non_critical", "cause": "get_card_bin_payment_methods_failed",
            "message": "Failed to get payment methods using card bin", "storeid": 600004})

    def test_sem_logError_na_pagina_o_aviso_aparece_igual(self):
        r = rodar(BIN, "semLogError")
        self.assertEqual(r["logs"], [])
        self.assertIn("reconhecer este cartão", r["status"])


if __name__ == "__main__":
    unittest.main()
