import pytest
from app.services.resolution import ResolutionError, plan_resize


def test_720p_to_4k_is_3x():
    plan = plan_resize(1280, 720, "4k")
    assert plan.final_size == (3840, 2160) and plan.scale_x == plan.scale_y == 3.0


def test_portrait_rotates_box():
    assert plan_resize(720, 1280, "4k").final_size == (2160, 3840)


def test_non_16_9_keeps_aspect():
    plan = plan_resize(1000, 1000, "4k")          # square image
    assert plan.final_size == (2160, 2160)
    plan = plan_resize(1200, 800, "fullhd")       # 3:2
    w, h = plan.final_size
    assert abs(w / h - 1.5) < 0.01 and h == 1080


def test_fill_crops_to_exact_box():
    plan = plan_resize(1000, 1000, "fullhd", "fill")
    assert plan.final_size == (1920, 1080) and plan.needs_crop


def test_original_and_limits():
    assert plan_resize(640, 480, "original").final_size == (640, 480)
    assert plan_resize(4000, 3000, "720p").final_size == (960, 720)  # downscale
    with pytest.raises(ResolutionError):
        plan_resize(100, 100, "custom", custom=(9000, 100))
    with pytest.raises(ResolutionError):
        plan_resize(100, 100, "custom", custom=(0, 100))
    with pytest.raises(ResolutionError):
        plan_resize(100, 100, "custom")
