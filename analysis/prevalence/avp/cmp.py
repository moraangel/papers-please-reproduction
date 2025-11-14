from bs4 import BeautifulSoup
from . import Detector


class CmpAgeVerif(Detector):
    @staticmethod
    def run_checks(webpage: str, soup: BeautifulSoup) -> dict[str, bool]:
        return {"class": ".cmpageverify" in webpage}
