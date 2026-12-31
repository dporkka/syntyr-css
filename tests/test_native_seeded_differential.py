"""Deterministic generated worker parity; native diagnostics are never authoritative."""
import json
import os
from pathlib import Path
import random
import unittest
from scripts.native_validator_worker import NativeWorker
from scripts.syntyr_check import validate_html

attrs=[
 "", " id='a'", " id='a' aria-labelledby='b'", " id='a' aria-describedby='missing b'",
 " class='syn-buton'", " class='syn-button syn-button--primary'", " class='syn-root\u00a0syn-buton'",
 " data-syn-theme", " data-syn-theme=''", " data-syn-theme='grid' data-syn-theme",
 " list='b'", " list", " popovertarget='b'", " commandfor='b' command='show-modal'",
 " aria-label='&nbsp;'", " aria-label='Name &amp; Co'", " aria-label='{{ label }}'",
 " class='syn-but&#116;on'", " class='syn-buton' class='syn-button'",
 " class='syn-button' {{if .Selected}}selected{{end}}"
]
wrappers=[
 "{}","<html>{}</html>","<html><label>{}</label></html>",
 "<html><section hidden>{}</section></html>","<html><template>{}</template></html>",
 "<html><div id='b' popover></div>{}</html>","<html><datalist id='b'></datalist>{}</html>",
 "<html><dialog id='b'></dialog>{}</html>","<html><details>{}</details></html>",
 "<html><label for='a'>A</label>{}</html>","<html><div id='a'></div>{}</html>"
]

@unittest.skipUnless(os.environ.get("SYNTYR_HTML_INSPECTOR") and os.name=="posix","optional POSIX native worker")
class NativeSeededDifferentialTests(unittest.TestCase):
    def test_generated_semantic_design_parity(self):
        contract=json.loads(Path("metadata/syntyr-contract.json").read_text())
        for seed in (20261204,20261205):
            rng=random.Random(seed)
            with NativeWorker(os.environ["SYNTYR_HTML_INSPECTOR"],contract) as worker:
                self.assertIsNotNone(worker.process)
                for i in range(240):
                    tag=rng.choice(["input","button","div","select","summary","textarea"])
                    source=rng.choice(wrappers).format("<"+tag+rng.choice(attrs)+">"+("" if tag=="input" else "</"+tag+">"))
                    if i%7==0:
                        source="é🙂\r\n"+source
                    with self.subTest(seed=seed,i=i):
                        expected=validate_html(source,contract,semantic=True,design=bool(i%2))
                        self.assertEqual(worker.diagnostics(source,semantic=True,design=bool(i%2)),expected)
