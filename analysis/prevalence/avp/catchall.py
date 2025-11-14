import re
from bs4 import BeautifulSoup
from . import Detector


class CatchAll(Detector):
    @staticmethod
    def run_checks(webpage: str, soup: BeautifulSoup) -> dict[str, bool]:
        pattern = re.compile(r"\bage[ -_]verif", re.I)
        return {"wildcard": pattern.search(webpage) is not None}


def test_text():
    fixture = '<a href="/"><Age Verification/a>'
    soup = BeautifulSoup(fixture, "lxml")
    assert Detector.detect(CatchAll.run_checks(fixture, soup))


def test_some_script():
    fixture = '<script src="/foo/age-verify.js"></script>'
    soup = BeautifulSoup(fixture, "lxml")
    assert Detector.detect(CatchAll.run_checks(fixture, soup))
