<?php

namespace Tests\Unit;

use Tests\TestCase;
use App\Models\StandarWho;
use App\Services\ZScoreCalculator;
use Illuminate\Foundation\Testing\RefreshDatabase;

class ZScoreCalculatorTest extends TestCase
{
    use RefreshDatabase;

    private ZScoreCalculator $calculator;

    protected function setUp(): void
    {
        parent::setUp();
        $this->calculator = new ZScoreCalculator();

        // Seed some sample WHO growth standards
        // BB/U Boys 0m: median=3.3, sd=0.40
        StandarWho::create([
            'indikator' => 'BB/U',
            'jenis_kelamin' => 'L',
            'usia_bulan' => 0,
            'median' => 3.3,
            'sd' => 0.40,
        ]);

        // BB/U Boys 12m: median=9.6, sd=1.00
        StandarWho::create([
            'indikator' => 'BB/U',
            'jenis_kelamin' => 'L',
            'usia_bulan' => 12,
            'median' => 9.6,
            'sd' => 1.00,
        ]);

        // TB/U Girls 24m: median=86.4, sd=3.10
        StandarWho::create([
            'indikator' => 'TB/U',
            'jenis_kelamin' => 'P',
            'usia_bulan' => 24,
            'median' => 86.4,
            'sd' => 3.10,
        ]);
    }

    public function test_calculate_normal_weight()
    {
        // 0 months, 3.3 kg (exactly median)
        $result = $this->calculator->calculate(3.3, 0, 'L', 'BB/U');
        $this->assertEquals(0.0, $result['z_score']);
        $this->assertEquals('Normal', $result['status']);
    }

    public function test_calculate_underweight()
    {
        // 12 months, 7.0 kg (Z = (7 - 9.6) / 1 = -2.6)
        $result = $this->calculator->calculate(7.0, 12, 'L', 'BB/U');
        $this->assertEquals(-2.6, $result['z_score']);
        $this->assertEquals('Kurang', $result['status']);
    }

    public function test_calculate_severely_underweight()
    {
        // 12 months, 6.0 kg (Z = (6.0 - 9.6) / 1 = -3.6)
        $result = $this->calculator->calculate(6.0, 12, 'L', 'BB/U');
        $this->assertEquals(-3.6, $result['z_score']);
        $this->assertEquals('Sangat Kurang', $result['status']);
    }

    public function test_calculate_stunted_height()
    {
        // 24 months girl, 78 cm (Z = (78 - 86.4) / 3.1 = -2.71)
        $result = $this->calculator->calculate(78.0, 24, 'P', 'TB/U');
        $this->assertEquals(-2.71, $result['z_score']);
        $this->assertEquals('Pendek', $result['status']);
    }

    public function test_calculate_severely_stunted_height()
    {
        // 24 months girl, 75 cm (Z = (75 - 86.4) / 3.1 = -3.68)
        $result = $this->calculator->calculate(75.0, 24, 'P', 'TB/U');
        $this->assertEquals(-3.68, $result['z_score']);
        $this->assertEquals('Sangat Pendek', $result['status']);
    }
}
