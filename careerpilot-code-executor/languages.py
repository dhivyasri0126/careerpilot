"""Language registry for CareerPilot's self-owned code executor.

Phase 1 enables PYTHON first so we can verify the entire execution lifecycle
incrementally before enabling JAVA, C, and CPP in Phase 2.
"""

from dataclasses import dataclass
import shutil
import sys
from typing import Dict, List, Optional


@dataclass(frozen=True)
class LanguageSpec:
    key: str
    filename: str
    compile_cmd: Optional[List[str]]
    run_cmd: List[str]
    enabled: bool = True


def _python_bin() -> str:
    return shutil.which("python3") or shutil.which("python") or sys.executable


def _java_compile_bin() -> str:
    return shutil.which("javac") or "javac"


def _java_run_bin() -> str:
    return shutil.which("java") or "java"


LANGUAGE_REGISTRY: Dict[str, LanguageSpec] = {
    "python": LanguageSpec(
        key="python",
        filename="main.py",
        compile_cmd=None,
        run_cmd=[_python_bin(), "-I", "-u", "main.py"],  # -I = isolated mode (no user site/env hijacks)
        enabled=True,
    ),
    # Prepared for Phase 2 (intentionally disabled until Python slice is verified)
    "java": LanguageSpec(
        key="java",
        filename="Main.java",
        compile_cmd=[_java_compile_bin(), "-encoding", "UTF-8", "Main.java"],
        run_cmd=[_java_run_bin(), "-Xmx256m", "-Dfile.encoding=UTF-8", "-cp", ".", "Main"],
        enabled=shutil.which("javac") is not None and shutil.which("java") is not None,
    ),
    "c": LanguageSpec(
        key="c",
        filename="main.c",
        compile_cmd=["gcc", "-O2", "-std=c17", "main.c", "-o", "main"],
        run_cmd=["./main"],
        enabled=False,
    ),
    "cpp": LanguageSpec(
        key="cpp",
        filename="main.cpp",
        compile_cmd=["g++", "-O2", "-std=c++17", "main.cpp", "-o", "main"],
        run_cmd=["./main"],
        enabled=False,
    ),
}


def get_language_spec(language: str) -> Optional[LanguageSpec]:
    if not language:
        return None
    spec = LANGUAGE_REGISTRY.get(language.strip().lower())
    if spec is None or not spec.enabled:
        return None
    return spec


def list_enabled_languages() -> List[str]:
    return [k for k, v in LANGUAGE_REGISTRY.items() if v.enabled]
