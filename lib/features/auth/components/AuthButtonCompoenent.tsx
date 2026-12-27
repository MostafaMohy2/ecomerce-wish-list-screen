import {ActivityIndicator, Animated, Pressable, StyleSheet, Text} from "react-native";
import View = Animated.View;
import {AppColors} from "../../../core/theme/AppColors.ts";


interface AuthButtonProps {
    title: string,
    isLoading: boolean,
    onPress: () => void,
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: AppColors.white,
        padding: 16,
        alignItems: "center",
        marginHorizontal: 16, marginVertical: 8,
        borderRadius: 16,
    },
    text: {
        fontSize: 20,
        color: AppColors.main,
        fontWeight: "bold",
    }
})

export default function AuthButtonComponent(data: AuthButtonProps) {
    return <Pressable style={styles.button} onPress={data.onPress}>
        {data.isLoading ? <ActivityIndicator/> : <Text style={styles.text}>{data.title}</Text>}
    </Pressable>
}