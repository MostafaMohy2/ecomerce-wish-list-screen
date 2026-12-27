import {Animated, Image, Pressable, StyleSheet, Text, TextInput} from "react-native";
import View = Animated.View;
import {AppColors} from "../../../core/theme/AppColors.ts";
import {AppAssets} from "../../../core/constants/AppAssets";
import {AppTheme} from "../../../core/theme/AppTheme.tsx";


const style = StyleSheet.create({
    container: {
        backgroundColor: AppColors.white,
        padding: 16,
        margin: 16,
        borderRadius: 16,
        flexDirection: "row"
    },
    textFieldText: {
        flex: 1
    }
})


interface TextFromFieldComponentProps {
    value: string,
    onChange: (value: string) => void
    label?: string,
    placeholder?: string,
    error?: string,
    isPassword: boolean,
    isVisiaible: boolean,
    onPasswordChange?: (isPassword: boolean) => void,
}

export default function TextFromFieldComponent(data: TextFromFieldComponentProps) {
    return <View>
        {data.label !== undefined ? <Text style={[AppTheme.bodyLarge, {
            marginHorizontal: 16,
            marginTop: 16
        }]}>{data.label}</Text> : <View/>}
        <View style={style.container}>
            <TextInput
                style={style.textFieldText}
                value={data.value}
                onChangeText={data.onChange}
                placeholder={data.placeholder}
                secureTextEntry={!data.isVisiaible}
            />

            {
                data.isPassword ?
                    <Pressable onPress={() => {
                        if (data.onPasswordChange) {
                            data.onPasswordChange(!data.isVisiaible)
                        }
                    }}>
                        {!data.isVisiaible?<Image
                            source={AppAssets.eyeClosed}/>:<Image
                            source={AppAssets.eyeOpen}/>}

                    </Pressable> : <View/>
            }

        </View>
        {data.error !== undefined ? <Text style={[AppTheme.bodySmall, {
            marginHorizontal: 16,
            color: "red"
        }]}>{data.error}</Text> : <View/>}

    </View>
}