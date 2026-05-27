"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Calculator, Clock, Pen as Yen } from "lucide-react"

// 工数データの定義
const workData = {
  sections: {
    simpleMain: {
      name: "簡易版メインビジュアル",
      structure: 0.5,
      design: 1.5,
      implementation: 2,
    },
    normalMain: {
      name: "通常版メインビジュアル",
      structure: 1, // データに記載なし
      design: 3,
      implementation: 4,
    },
    headerFooter: {
      name: "ヘッダーフッター",
      structure: 0.5,
      design: 1,
      implementation: 2,
    },
    additionalSection: {
      name: "セクション",
      structure: 2,
      design: 3,
      implementation: 4,
    },
  },
}

type SectionKey = keyof typeof workData.sections
type WorkPhase = "structure" | "design" | "implementation"

interface SelectedSection {
  key: SectionKey
  quantity: number
}

export default function LPEstimateApp() {
  const [selectedSections, setSelectedSections] = useState<SelectedSection[]>([])
  const [hourlyRate, setHourlyRate] = useState<number>(5000)

  // セクションの選択/選択解除
  const toggleSection = (sectionKey: SectionKey) => {
    setSelectedSections((prev) => {
      const existing = prev.find((s) => s.key === sectionKey)
      if (existing) {
        return prev.filter((s) => s.key !== sectionKey)
      } else {
        return [...prev, { key: sectionKey, quantity: 1 }]
      }
    })
  }

  // セクションの数量変更
  const updateQuantity = (sectionKey: SectionKey, quantity: number) => {
    if (quantity <= 0) {
      setSelectedSections((prev) => prev.filter((s) => s.key !== sectionKey))
      return
    }

    setSelectedSections((prev) => prev.map((s) => (s.key === sectionKey ? { ...s, quantity } : s)))
  }

  // 合計工数と金額の計算
  const totals = useMemo(() => {
    let totalHours = 0
    const phaseHours: Record<WorkPhase, number> = {
      structure: 0,
      design: 0,
      implementation: 0,
    }

    selectedSections.forEach(({ key, quantity }) => {
      const section = workData.sections[key]
      phaseHours.structure += section.structure * quantity
      phaseHours.design += section.design * quantity
      phaseHours.implementation += section.implementation * quantity
    })

    totalHours = phaseHours.structure + phaseHours.design + phaseHours.implementation
    const totalAmount = totalHours * hourlyRate

    return {
      totalHours,
      phaseHours,
      totalAmount,
    }
  }, [selectedSections, hourlyRate])

  const isSelected = (sectionKey: SectionKey) => selectedSections.some((s) => s.key === sectionKey)

  const getQuantity = (sectionKey: SectionKey) => selectedSections.find((s) => s.key === sectionKey)?.quantity || 0

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* ヘッダー */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-foreground flex items-center justify-center gap-2">
            <Calculator className="h-8 w-8 text-primary" />
            LP制作見積もりアプリ
          </h1>
          <p className="text-muted-foreground">
            Figma・v0を活用したランディングページ制作（レスポンシブ対応）の工数見積もりツール
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* セクション選択 */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>セクション選択</CardTitle>
                <CardDescription>制作するセクションを選択してください</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(workData.sections).map(([key, section]) => {
                  const sectionKey = key as SectionKey
                  const selected = isSelected(sectionKey)
                  const quantity = getQuantity(sectionKey)

                  return (
                    <div key={key} className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <Checkbox id={key} checked={selected} onCheckedChange={() => toggleSection(sectionKey)} />
                        <Label htmlFor={key} className="text-base font-medium cursor-pointer">
                          {section.name}
                        </Label>
                      </div>

                      {selected && (
                        <div className="ml-6 space-y-3">
                          <div className="flex items-center space-x-2">
                            <Label htmlFor={`quantity-${key}`} className="text-sm">
                              数量:
                            </Label>
                            <Input
                              id={`quantity-${key}`}
                              type="number"
                              min="1"
                              value={quantity}
                              onChange={(e) => updateQuantity(sectionKey, Number.parseInt(e.target.value) || 1)}
                              className="w-20"
                            />
                            <span className="text-sm text-muted-foreground">点</span>
                          </div>

                          <div className="grid grid-cols-3 gap-2 text-sm">
                            <div className="bg-muted p-2 rounded">
                              <div className="font-medium">構成</div>
                              <div className="text-muted-foreground">
                                {section.structure}時間 × {quantity}点 = {section.structure * quantity}時間
                              </div>
                            </div>
                            <div className="bg-muted p-2 rounded">
                              <div className="font-medium">デザイン</div>
                              <div className="text-muted-foreground">
                                {section.design}時間 × {quantity}点 = {section.design * quantity}時間
                              </div>
                            </div>
                            <div className="bg-muted p-2 rounded">
                              <div className="font-medium">実装</div>
                              <div className="text-muted-foreground">
                                {section.implementation}時間 × {quantity}点 = {section.implementation * quantity}時間
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          </div>

          {/* 見積もり結果 */}
          <div className="space-y-4">
            {/* 時間単価設定 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Yen className="h-5 w-5" />
                  時間単価設定
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label htmlFor="hourly-rate">時間単価 (円)</Label>
                  <Input
                    id="hourly-rate"
                    type="number"
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(Number.parseInt(e.target.value) || 0)}
                    placeholder="5000"
                  />
                </div>
              </CardContent>
            </Card>

            {/* 工数サマリー */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  工数サマリー
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">構成</span>
                    <Badge variant="secondary">{totals.phaseHours.structure}時間</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">デザイン</span>
                    <Badge variant="secondary">{totals.phaseHours.design}時間</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">実装</span>
                    <Badge variant="secondary">{totals.phaseHours.implementation}時間</Badge>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">合計工数</span>
                    <Badge className="bg-primary text-primary-foreground">{totals.totalHours}時間</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium">見積もり金額</span>
                    <Badge className="bg-accent text-accent-foreground">¥{totals.totalAmount.toLocaleString()}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* リセットボタン */}
            <Button
              variant="outline"
              className="w-full bg-transparent"
              onClick={() => setSelectedSections([])}
              disabled={selectedSections.length === 0}
            >
              選択をリセット
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
