from playwright.sync_api import sync_playwright, expect
import time
import os

def run_verification():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # Navigate to the app (assuming it's served on port 5173)
        try:
            page.goto("http://localhost:5173")
        except Exception as e:
            print(f"Failed to navigate: {e}")
            # Try a few more times if server is still starting
            time.sleep(5)
            page.goto("http://localhost:5173")

        # Verify header is present
        expect(page.get_by_text("MONITOR DE SALUD")).to_be_visible()
        expect(page.get_by_role("heading", name="Tratamientos Crónicos")).to_be_visible()

        # Verify tabs
        expect(page.get_by_role("button", name="Checklist Hoy")).to_be_visible()
        expect(page.get_by_role("button", name="Tratamientos")).to_be_visible()
        expect(page.get_by_role("button", name="Reporte IA")).to_be_visible()

        # Take screenshot of empty checklist
        page.screenshot(path="tests/checklist_empty.png")
        print("Screenshot saved: tests/checklist_empty.png")

        # Go to Treatments tab
        page.get_by_role("button", name="Tratamientos").click()
        expect(page.get_by_text("Tratamientos bajo Control")).to_be_visible()

        # Add a treatment
        page.get_by_role("button", name="Registrar Primer Medicamento").click()
        page.get_by_label("Nombre del medicamento").fill("Metformina")
        page.get_by_label("Dosis sugerida").fill("850 mg")
        page.get_by_role("button", name="Dos veces al día").click()
        page.get_by_role("button", name="Registrar Tratamiento").click()

        expect(page.get_by_role("heading", name="Metformina").first).to_be_visible()
        page.screenshot(path="tests/treatments_added.png")
        print("Screenshot saved: tests/treatments_added.png")

        # Go back to Checklist
        page.get_by_role("button", name="Checklist Hoy").click()
        expect(page.get_by_role("heading", name="Metformina").first).to_be_visible()
        expect(page.get_by_text("Hora: 08:00").first).to_be_visible()
        expect(page.get_by_text("Hora: 20:00").first).to_be_visible()

        page.screenshot(path="tests/checklist_with_doses.png")
        print("Screenshot saved: tests/checklist_with_doses.png")

        # Mark one as taken
        page.locator(".dose-card").first.get_by_role("button", name="Tomada").click()
        expect(page.get_by_text("✓ Registrada con éxito").first).to_be_visible()

        # Go to Reports
        page.get_by_role("button", name="Reporte IA").click()
        page.get_by_role("button", name="Generar Reporte Médico de Hoy").click()

        # Wait for loading
        time.sleep(3)
        expect(page.get_by_text("REPORTE MÉDICO DE CONTROL").first).to_be_visible()
        page.screenshot(path="tests/report_generated.png")
        print("Screenshot saved: tests/report_generated.png")

        browser.close()

if __name__ == "__main__":
    run_verification()
